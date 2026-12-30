import asyncHandler from "../middleware/asyncHandler.js";
import Venue, { VENUE_TYPES, VERIFICATION_STATUSES } from "../models/VenueModel.js";
import Claim from "../models/ClaimModel.js";
import VenueDailyStat from "../models/VenueDailyStatModel.js";
import Gig from "../models/GigModel.js";
import Application from "../models/ApplicationModel.js";
import SponsoredCampaign from "../models/SponsoredCampaignModel.js";
import geocodeAddress from "../services/geocodeService.js";
import logAdminAction from "../services/adminLogService.js";

const PAGE_SIZE = 20;
const isAdmin = (user) => ["admin", "superadmin"].includes(user.role);

// Un pro contrôle une fiche s'il l'a créée, si sa revendication a été
// approuvée, ou s'il a été invité comme co-gestionnaire (DEC-083, §7).
const canManageVenue = (user, venue) =>
  isAdmin(user) ||
  String(venue.createdBy) === String(user._id) ||
  (venue.claimedBy && String(venue.claimedBy) === String(user._id)) ||
  (venue.managers || []).some((m) => String(m._id || m) === String(user._id));

// Le PROPRIÉTAIRE seul (créateur/revendicateur/admin) gère les co-gestionnaires
// — un invité ne peut pas inviter à son tour.
const isVenueOwner = (user, venue) =>
  isAdmin(user) ||
  String(venue.createdBy) === String(user._id) ||
  (venue.claimedBy && String(venue.claimedBy) === String(user._id));

const applyVenueBody = (venue, body, { adminFields = false } = {}) => {
  const fields = [
    "name", "type", "description", "address", "city", "country",
    "coverPhoto", "website", "socials", "contactEmail", "contactPhone",
    "capacity", "djGear", "soundSystem",
  ];
  fields.forEach((f) => {
    if (body[f] !== undefined) venue[f] = body[f];
  });
  if (body.musicStyles !== undefined) {
    venue.musicStyles = Array.isArray(body.musicStyles)
      ? body.musicStyles
      : String(body.musicStyles)
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
  }
  if (body.hiringActive !== undefined) venue.hiringActive = Boolean(body.hiringActive);
  if (body.longitude !== undefined && body.latitude !== undefined) {
    venue.location = {
      type: "Point",
      coordinates: [Number(body.longitude), Number(body.latitude)],
    };
  }
  if (adminFields) {
    if (
      body.verificationStatus !== undefined &&
      VERIFICATION_STATUSES.includes(body.verificationStatus)
    ) {
      venue.verificationStatus = body.verificationStatus;
    }
    if (body.isPublished !== undefined) venue.isPublished = Boolean(body.isPublished);
  }
};

// ============================== PUBLIC (DJ Map — DEC-020) ==============================

// @desc    Configuration publique de la carte (token pk. Mapbox)
// @route   GET /api/venues/public/config
// @access  Public
const getMapConfig = asyncHandler(async (req, res) => {
  res.json({ mapboxToken: process.env.MAPBOX_TOKEN || null });
});

// @desc    Fiches publiées dans la zone affichée (bounding box + filtres)
// @route   GET /api/venues/public/map?west=&south=&east=&north=&type=&style=&hiring=&verified=
// @access  Public
const getPublicMapVenues = asyncHandler(async (req, res) => {
  const { west, south, east, north } = req.query;
  const filter = { isPublished: true };

  if ([west, south, east, north].every((v) => v !== undefined)) {
    filter.location = {
      $geoWithin: {
        $box: [
          [Number(west), Number(south)],
          [Number(east), Number(north)],
        ],
      },
    };
  }
  if (VENUE_TYPES.includes(req.query.type)) filter.type = req.query.type;
  if (req.query.style) {
    const rx = new RegExp(
      String(req.query.style).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );
    filter.musicStyles = rx;
  }
  if (req.query.hiring === "true") filter.hiringActive = true;
  if (req.query.verified === "true") filter.verificationStatus = "verified";

  const venues = await Venue.find(filter)
    .select(
      "name type city country location hiringActive verificationStatus coverPhoto musicStyles"
    )
    .limit(300)
    .lean();

  // Mises en avant sponsorisées (DEC-083, §8) : badge « Sponsorisé » explicite
  // sur les fiches ayant une campagne active — jamais d'effet sur note/avis.
  let sponsoredSet = new Set();
  if (venues.length) {
    const active = await SponsoredCampaign.find({
      venue: { $in: venues.map((v) => v._id) },
      placement: "map",
      status: "active",
      endAt: { $gt: new Date() },
    })
      .select("venue")
      .lean();
    sponsoredSet = new Set(active.map((c) => String(c.venue)));
    if (active.length) {
      // Impression = apparition dans les résultats (fire-and-forget).
      SponsoredCampaign.updateMany(
        { _id: { $in: active.map((c) => c._id) } },
        { $inc: { "stats.impressions": 1 } }
      ).catch(() => {});
    }
  }

  res.json(
    venues.map((venue) => ({
      ...venue,
      sponsored: sponsoredSet.has(String(venue._id)) || undefined,
    }))
  );
});

// @desc    Fiche publique détaillée
// @route   GET /api/venues/public/:id
// @access  Public
const getPublicVenue = asyncHandler(async (req, res) => {
  const venue = await Venue.findOne({
    _id: req.params.id,
    isPublished: true,
  }).select("-createdBy -claimedBy");
  if (!venue) {
    res.status(404);
    throw new Error("Établissement introuvable");
  }

  // Compteur de vues quotidien (DEC-040) — fire-and-forget, jamais bloquant.
  const today = new Date().toISOString().slice(0, 10);
  VenueDailyStat.updateOne(
    { venue: venue._id, date: today },
    { $inc: { views: 1 } },
    { upsert: true }
  ).catch(() => {});

  // Campagne sponsorisée active : badge sur la fiche + clic comptabilisé.
  const campaign = await SponsoredCampaign.findOne({
    venue: venue._id,
    status: "active",
    endAt: { $gt: new Date() },
  }).select("_id");
  if (campaign) {
    SponsoredCampaign.updateOne(
      { _id: campaign._id },
      { $inc: { "stats.clicks": 1 } }
    ).catch(() => {});
  }

  res.json({ ...venue.toObject(), sponsored: Boolean(campaign) || undefined });
});

// @desc    Statistiques d'une fiche (30 jours de vues + totaux)
// @route   GET /api/venues/:id/stats
// @access  Pro (sa fiche) / Admin — DEC-040
const getVenueStats = asyncHandler(async (req, res) => {
  const venue = await Venue.findById(req.params.id);
  if (!venue) {
    res.status(404);
    throw new Error("Établissement introuvable");
  }
  if (!canManageVenue(req.user, venue)) {
    res.status(403);
    throw new Error("Vous ne contrôlez pas cette fiche");
  }

  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
  const daily = await VenueDailyStat.find({
    venue: venue._id,
    date: { $gte: since },
  }).sort({ date: 1 });

  const gigIds = await Gig.find({ venue: venue._id }).distinct("_id");
  const [gigsOpen, applicationsTotal, applicationsPending] = await Promise.all([
    Gig.countDocuments({ venue: venue._id, status: "open" }),
    gigIds.length ? Application.countDocuments({ gig: { $in: gigIds } }) : 0,
    gigIds.length
      ? Application.countDocuments({ gig: { $in: gigIds }, status: "pending" })
      : 0,
  ]);

  res.json({
    views: daily.map((d) => ({ date: d.date, views: d.views })),
    totals: {
      views30: daily.reduce((sum, d) => sum + d.views, 0),
      gigsOpen,
      applicationsTotal,
      applicationsPending,
      reviews: venue.reviewStats?.count || 0,
      ratingAvg: venue.reviewStats?.avg ?? null,
      paymentOkPct: venue.reviewStats?.paymentOkPct ?? null,
    },
  });
});

// @desc    Géocodage public (recherche de ville sur la carte)
// @route   POST /api/venues/public/geocode
// @access  Public (rate-limité dans les routes)
const publicGeocode = asyncHandler(async (req, res) => {
  const result = await geocodeAddress(req.body);
  if (!result) {
    res.status(404);
    throw new Error("Lieu introuvable");
  }
  res.json(result);
});

// ============================== COMMUN (pro + admin) ==============================

// @desc    Géocoder une adresse (Mapbox, côté serveur)
// @route   POST /api/venues/geocode
// @access  Pro / Admin
const geocode = asyncHandler(async (req, res) => {
  const result = await geocodeAddress(req.body);
  if (!result) {
    res.status(404);
    throw new Error("Adresse introuvable — précisez la ville et le pays");
  }
  res.json(result);
});

// ============================== ESPACE PRO ==============================

// @desc    Mes établissements (créés ou revendiqués)
// @route   GET /api/venues/mine
// @access  Pro
const getMyVenues = asyncHandler(async (req, res) => {
  const venues = await Venue.find({
    $or: [
      { createdBy: req.user._id },
      { claimedBy: req.user._id },
      { managers: req.user._id }, // co-gestion (DEC-083)
    ],
  })
    .populate("managers", "name email")
    .sort({ updatedAt: -1 });
  res.json(venues);
});

// @desc    Vue d'ensemble pro (DEC-087, §7) : TOUTES mes fiches agrégées —
//          candidatures à traiter, avis sans réponse, vues 30 j, campagnes.
// @route   GET /api/venues/pro/overview
// @access  Pro / Admin
const getProOverview = asyncHandler(async (req, res) => {
  const venues = await Venue.find({
    $or: [
      { createdBy: req.user._id },
      { claimedBy: req.user._id },
      { managers: req.user._id },
    ],
  })
    .select("name city reviewStats")
    .lean();
  const venueIds = venues.map((v) => v._id);

  const [{ default: Review }, { default: SponsoredCampaignModel }] = await Promise.all([
    import("../models/ReviewModel.js"),
    import("../models/SponsoredCampaignModel.js"),
  ]);

  const gigIds = venueIds.length
    ? await Gig.find({ venue: { $in: venueIds } }).distinct("_id")
    : [];

  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const [
    pendingApplications,
    latestApplications,
    openGigs,
    reviewsNoReply,
    activeCampaigns,
    viewsAgg,
  ] = await Promise.all([
    gigIds.length
      ? Application.countDocuments({ gig: { $in: gigIds }, status: "pending" })
      : 0,
    gigIds.length
      ? Application.find({ gig: { $in: gigIds }, status: "pending" })
          .populate("dj", "name profile.artistName")
          .populate({ path: "gig", select: "title date venue", populate: { path: "venue", select: "name" } })
          .sort({ createdAt: -1 })
          .limit(5)
          .lean()
      : [],
    gigIds.length ? Gig.countDocuments({ venue: { $in: venueIds }, status: "open" }) : 0,
    venueIds.length
      ? Review.find({
          venue: { $in: venueIds },
          status: "published",
          "venueReply.text": { $in: [null, ""] },
        })
          .populate("venue", "name")
          .populate("author", "name profile.artistName")
          .sort({ createdAt: -1 })
          .limit(5)
          .lean()
      : [],
    venueIds.length
      ? SponsoredCampaignModel.find({
          venue: { $in: venueIds },
          status: "active",
          endAt: { $gt: new Date() },
        })
          .populate("venue", "name")
          .select("venue placement endAt stats")
          .lean()
      : [],
    venueIds.length
      ? VenueDailyStat.aggregate([
          { $match: { venue: { $in: venueIds }, date: { $gte: since } } },
          { $group: { _id: null, views: { $sum: "$views" } } },
        ])
      : [],
  ]);

  res.json({
    venuesCount: venues.length,
    venues: venues.slice(0, 10),
    views30: viewsAgg[0]?.views || 0,
    openGigs,
    pendingApplications,
    latestApplications: latestApplications.map((a) => ({
      id: a._id,
      dj: a.dj?.profile?.artistName || a.dj?.name || "DJ",
      gig: a.gig?.title,
      venue: a.gig?.venue?.name,
      date: a.gig?.date,
      at: a.createdAt,
    })),
    reviewsNoReply: reviewsNoReply.map((r) => ({
      id: r._id,
      venue: r.venue?.name,
      venueId: r.venue?._id,
      author: r.author?.profile?.artistName || r.author?.name || "DJ",
      rating: r.rating,
      comment: (r.comment || "").slice(0, 140),
      at: r.createdAt,
    })),
    activeCampaigns,
  });
});

// @desc    Inviter un co-gestionnaire sur une fiche (compte pro existant)
// @route   POST /api/venues/:id/managers { email }
// @access  Pro (propriétaire de la fiche) / Admin — DEC-083 (§7)
const addVenueManager = asyncHandler(async (req, res) => {
  const venue = await Venue.findById(req.params.id);
  if (!venue) {
    res.status(404);
    throw new Error("Établissement introuvable");
  }
  if (!isVenueOwner(req.user, venue)) {
    res.status(403);
    throw new Error("Seul le propriétaire de la fiche peut inviter des co-gestionnaires");
  }
  if ((venue.managers || []).length >= 5) {
    res.status(400);
    throw new Error("5 co-gestionnaires maximum par fiche");
  }
  const { default: User } = await import("../models/UserModel.js");
  const target = await User.findOne({
    email: String(req.body.email || "").toLowerCase().trim(),
    isActive: { $ne: false },
  }).select("_id name role");
  if (!target || !["pro", "admin", "superadmin"].includes(target.role)) {
    res.status(404);
    throw new Error("Aucun compte professionnel actif avec cet e-mail");
  }
  const already =
    String(target._id) === String(venue.createdBy) ||
    String(target._id) === String(venue.claimedBy) ||
    (venue.managers || []).some((m) => String(m) === String(target._id));
  if (already) {
    res.status(400);
    throw new Error("Ce compte gère déjà cette fiche");
  }
  venue.managers.push(target._id);
  await venue.save();
  const { notify } = await import("../services/notificationService.js");
  await notify(target._id, {
    type: "venue",
    title: `🤝 Vous êtes maintenant co-gestionnaire de « ${venue.name} » (${venue.city})`,
    link: "/pro/etablissements",
  });
  res.status(201).json({ message: "Co-gestionnaire ajouté", manager: { _id: target._id, name: target.name } });
});

// @desc    Retirer un co-gestionnaire (le propriétaire) ou se retirer soi-même
// @route   DELETE /api/venues/:id/managers/:userId
// @access  Pro / Admin — DEC-083
const removeVenueManager = asyncHandler(async (req, res) => {
  const venue = await Venue.findById(req.params.id);
  if (!venue) {
    res.status(404);
    throw new Error("Établissement introuvable");
  }
  const targetId = String(req.params.userId);
  const isSelf = targetId === String(req.user._id);
  if (!isVenueOwner(req.user, venue) && !isSelf) {
    res.status(403);
    throw new Error("Seul le propriétaire de la fiche peut retirer un co-gestionnaire");
  }
  venue.managers = (venue.managers || []).filter((m) => String(m) !== targetId);
  await venue.save();
  res.json({ message: isSelf ? "Vous ne gérez plus cette fiche" : "Co-gestionnaire retiré" });
});

// @desc    Créer un établissement (pro ou admin)
// @route   POST /api/venues
// @access  Pro / Admin
const createVenue = asyncHandler(async (req, res) => {
  const venue = new Venue({ createdBy: req.user._id });
  applyVenueBody(venue, req.body, { adminFields: isAdmin(req.user) });
  await venue.save();
  if (isAdmin(req.user)) {
    await logAdminAction(req.user, "venue.create", {
      targetType: "Venue",
      targetId: venue._id,
      details: { name: venue.name, city: venue.city },
    });
  }
  res.status(201).json(venue);
});

// @desc    Mettre à jour un établissement (propriétaire ou admin)
// @route   PUT /api/venues/:id
// @access  Pro (sa fiche) / Admin
const updateVenue = asyncHandler(async (req, res) => {
  const venue = await Venue.findById(req.params.id);
  if (!venue) {
    res.status(404);
    throw new Error("Établissement introuvable");
  }
  if (!canManageVenue(req.user, venue)) {
    res.status(403);
    throw new Error("Vous ne contrôlez pas cette fiche");
  }
  applyVenueBody(venue, req.body, { adminFields: isAdmin(req.user) });
  await venue.save();
  if (isAdmin(req.user)) {
    await logAdminAction(req.user, "venue.update", {
      targetType: "Venue",
      targetId: venue._id,
      details: { name: venue.name },
    });
  }
  res.json(venue);
});

// @desc    Rechercher des fiches à revendiquer (nom/ville)
// @route   GET /api/venues/search?q=
// @access  Pro
const searchVenues = asyncHandler(async (req, res) => {
  const q = String(req.query.q || "").trim();
  if (q.length < 2) return res.json([]);
  const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  const venues = await Venue.find({
    isPublished: true,
    $or: [{ name: rx }, { city: rx }],
  })
    .select("name type city country claimedBy verificationStatus")
    .limit(10);
  res.json(venues);
});

// @desc    Revendiquer une fiche
// @route   POST /api/venues/:id/claim
// @access  Pro
const claimVenue = asyncHandler(async (req, res) => {
  const venue = await Venue.findById(req.params.id);
  if (!venue) {
    res.status(404);
    throw new Error("Établissement introuvable");
  }
  if (venue.claimedBy) {
    res.status(400);
    throw new Error("Cette fiche est déjà contrôlée par un compte professionnel");
  }
  const existing = await Claim.findOne({
    venue: venue._id,
    user: req.user._id,
    status: "pending",
  });
  if (existing) {
    res.status(400);
    throw new Error("Vous avez déjà une revendication en attente pour cette fiche");
  }
  const claim = await Claim.create({
    venue: venue._id,
    user: req.user._id,
    message: req.body.message,
  });
  res.status(201).json({
    message: "Revendication envoyée — elle sera examinée par l'équipe.",
    claim,
  });
});

// @desc    Mes revendications
// @route   GET /api/venues/claims/mine
// @access  Pro
const getMyClaims = asyncHandler(async (req, res) => {
  const claims = await Claim.find({ user: req.user._id })
    .populate("venue", "name city country")
    .sort({ createdAt: -1 });
  res.json(claims);
});

// ============================== ADMIN ==============================

// @desc    Liste admin des établissements (filtres)
// @route   GET /api/admin/venues?page=&search=&type=&verification=
// @access  Admin
const getAdminVenues = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const filter = {};
  if (req.query.search) {
    const rx = new RegExp(
      String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );
    filter.$or = [{ name: rx }, { city: rx }, { country: rx }];
  }
  if (VENUE_TYPES.includes(req.query.type)) filter.type = req.query.type;
  if (VERIFICATION_STATUSES.includes(req.query.verification)) {
    filter.verificationStatus = req.query.verification;
  }

  const total = await Venue.countDocuments(filter);
  const venues = await Venue.find(filter)
    .populate("createdBy", "name email")
    .populate("claimedBy", "name email")
    .sort({ updatedAt: -1 })
    .skip((page - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE);

  res.json({ venues, page, pages: Math.ceil(total / PAGE_SIZE) || 1, total });
});

// @desc    Supprimer un établissement
// @route   DELETE /api/admin/venues/:id
// @access  Admin
const deleteVenue = asyncHandler(async (req, res) => {
  const venue = await Venue.findById(req.params.id);
  if (!venue) {
    res.status(404);
    throw new Error("Établissement introuvable");
  }
  await Claim.deleteMany({ venue: venue._id });
  await venue.deleteOne();
  await logAdminAction(req.user, "venue.delete", {
    targetType: "Venue",
    targetId: venue._id,
    details: { name: venue.name, city: venue.city },
  });
  res.json({ message: "Établissement supprimé" });
});

// @desc    Revendications (admin, filtrées par statut)
// @route   GET /api/admin/claims?status=
// @access  Admin
const getAdminClaims = asyncHandler(async (req, res) => {
  const filter = {};
  if (["pending", "approved", "rejected"].includes(req.query.status)) {
    filter.status = req.query.status;
  }
  const claims = await Claim.find(filter)
    .populate("venue", "name city country claimedBy")
    .populate("user", "name email role")
    .populate("handledBy", "name")
    .sort({ createdAt: -1 })
    .limit(100);
  res.json(claims);
});

// @desc    Traiter une revendication (approuver / rejeter)
// @route   PUT /api/admin/claims/:id
// @access  Admin
const handleClaim = asyncHandler(async (req, res) => {
  const { decision } = req.body; // "approved" | "rejected"
  if (!["approved", "rejected"].includes(decision)) {
    res.status(400);
    throw new Error("Décision invalide");
  }
  const claim = await Claim.findById(req.params.id).populate("venue");
  if (!claim) {
    res.status(404);
    throw new Error("Revendication introuvable");
  }
  if (claim.status !== "pending") {
    res.status(400);
    throw new Error("Revendication déjà traitée");
  }

  claim.status = decision;
  claim.handledBy = req.user._id;
  claim.handledAt = new Date();
  await claim.save();

  if (decision === "approved") {
    claim.venue.claimedBy = claim.user;
    await claim.venue.save();
    // Les autres revendications en attente sur cette fiche deviennent caduques.
    await Claim.updateMany(
      { venue: claim.venue._id, status: "pending" },
      { status: "rejected", handledBy: req.user._id, handledAt: new Date() }
    );
  }

  await logAdminAction(req.user, `claim.${decision}`, {
    targetType: "Claim",
    targetId: claim._id,
    details: { venue: claim.venue.name },
  });

  res.json({ message: "Revendication traitée", claim });
});

// @desc    Upload d'une photo d'établissement
// @route   POST /api/venues/upload
// @access  Pro / Admin
const uploadVenuePhoto = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error("Aucun fichier reçu");
  }
  res.status(201).json({ path: `/uploads/venues/${req.file.filename}` });
});

// ============================== DJ MAP v2 (IDEA-027) ==============================

// @desc    Proposer un lieu (tout utilisateur connecté) — fiche non vérifiée,
//          modération a posteriori (signalement/suppression admin).
// @route   POST /api/venues/suggest
// @access  Privé (tous rôles)
const suggestVenue = asyncHandler(async (req, res) => {
  // Anti-abus : 3 propositions par utilisateur et par 24 h.
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const recent = await Venue.countDocuments({
    createdBy: req.user._id,
    source: "community",
    createdAt: { $gt: dayAgo },
  });
  if (recent >= 3) {
    res.status(429);
    throw new Error("Limite atteinte : 3 propositions de lieux par jour");
  }

  const name = String(req.body.name || "").trim().slice(0, 120);
  const city = String(req.body.city || "").trim().slice(0, 80);
  const country = String(req.body.country || "").trim().slice(0, 80);
  const type = VENUE_TYPES.includes(req.body.type) ? req.body.type : "bar";
  if (name.length < 2 || !city || !country) {
    res.status(400);
    throw new Error("Nom, ville et pays sont requis");
  }

  // Doublon évident : même nom (insensible à la casse) dans la même ville.
  const rx = new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
  if (await Venue.exists({ name: rx, city: new RegExp(`^${city}$`, "i") })) {
    res.status(409);
    throw new Error("Ce lieu semble déjà référencé — cherchez-le sur la carte");
  }

  const located = await geocodeAddress({
    address: String(req.body.address || ""),
    city,
    country,
  });
  if (!located) {
    res.status(400);
    throw new Error("Adresse introuvable — précisez la ville et le pays");
  }

  const venue = await Venue.create({
    name,
    type,
    city,
    country,
    address: String(req.body.address || "").trim().slice(0, 200),
    website: String(req.body.website || "").trim().slice(0, 200),
    location: { type: "Point", coordinates: [located.longitude, located.latitude] },
    verificationStatus: "unverified",
    source: "community",
    createdBy: req.user._id,
  });

  // Les admins sont prévenus pour modération.
  const admins = await (await import("../models/UserModel.js")).default
    .find({ role: { $in: ["admin", "superadmin"] } })
    .select("_id");
  const { notify } = await import("../services/notificationService.js");
  for (const admin of admins) {
    await notify(admin._id, {
      type: "moderation",
      title: `📍 Lieu proposé par la communauté : ${venue.name} (${venue.city}) — à vérifier`,
      link: "/admin/venues",
    });
  }
  res.status(201).json({ venue: { _id: venue._id, name: venue.name } });
});

// @desc    Prévisualiser les lieux OpenStreetMap autour d'une ville (admin)
// @route   POST /api/admin/venues/osm/preview
// @access  Admin
const osmPreview = asyncHandler(async (req, res) => {
  const city = String(req.body.city || "").trim();
  const country = String(req.body.country || "").trim();
  if (!city) {
    res.status(400);
    throw new Error("Indiquez une ville");
  }
  const located = await geocodeAddress({ city, country });
  if (!located) {
    res.status(400);
    throw new Error("Ville introuvable");
  }
  const { fetchOsmVenues } = await import("../services/osmImportService.js");
  const items = await fetchOsmVenues({
    latitude: located.latitude,
    longitude: located.longitude,
    radius: Math.min(20000, Number(req.body.radius) || 6000),
  });
  // Marque ceux déjà importés (sourceId connu).
  const existing = await Venue.find({
    sourceId: { $in: items.map((i) => i.sourceId) },
  }).distinct("sourceId");
  const existingSet = new Set(existing);
  res.json({
    city,
    country,
    items: items.map((item) => ({
      ...item,
      alreadyImported: existingSet.has(item.sourceId),
    })),
  });
});

// @desc    Importer une sélection de lieux OSM (admin) — fiches non vérifiées,
//          attribution ODbL portée sur chaque fiche.
// @route   POST /api/admin/venues/osm/import
// @access  Admin
const osmImport = asyncHandler(async (req, res) => {
  const { OSM_ATTRIBUTION } = await import("../services/osmImportService.js");
  const city = String(req.body.city || "").trim().slice(0, 80);
  const country = String(req.body.country || "").trim().slice(0, 80);
  const items = Array.isArray(req.body.items) ? req.body.items.slice(0, 200) : [];
  if (!city || !country || items.length === 0) {
    res.status(400);
    throw new Error("Ville, pays et sélection de lieux requis");
  }

  let created = 0;
  let skipped = 0;
  for (const item of items) {
    const sourceId = String(item.sourceId || "");
    if (!/^(node|way|relation)\/\d+$/.test(sourceId)) continue;
    if (await Venue.exists({ sourceId })) {
      skipped += 1;
      continue;
    }
    const type = VENUE_TYPES.includes(item.type) ? item.type : "bar";
    const longitude = Number(item.longitude);
    const latitude = Number(item.latitude);
    if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) continue;
    try {
      await Venue.create({
        name: String(item.name || "").trim().slice(0, 120),
        type,
        city: String(item.city || "").trim().slice(0, 80) || city,
        country,
        address: String(item.address || "").trim().slice(0, 200),
        website: String(item.website || "").trim().slice(0, 200),
        contactPhone: String(item.phone || "").trim().slice(0, 40),
        description: OSM_ATTRIBUTION,
        location: { type: "Point", coordinates: [longitude, latitude] },
        verificationStatus: "unverified",
        source: "osm",
        sourceId,
        createdBy: req.user._id,
      });
      created += 1;
    } catch {
      skipped += 1;
    }
  }

  await logAdminAction(req.user, "venue.osmImport", {
    details: { city, country, created, skipped },
  });
  res.status(201).json({ created, skipped });
});

export {
  getMapConfig,
  getPublicMapVenues,
  getPublicVenue,
  getVenueStats,
  publicGeocode,
  geocode,
  getMyVenues,
  getProOverview,
  addVenueManager,
  removeVenueManager,
  createVenue,
  updateVenue,
  searchVenues,
  claimVenue,
  getMyClaims,
  getAdminVenues,
  deleteVenue,
  getAdminClaims,
  handleClaim,
  uploadVenuePhoto,
  suggestVenue,
  osmPreview,
  osmImport,
};
