import asyncHandler from "../middleware/asyncHandler.js";
import Gig, { GIG_LEVELS } from "../models/GigModel.js";
import Application from "../models/ApplicationModel.js";
import Venue from "../models/VenueModel.js";
import logAdminAction from "../services/adminLogService.js";
import { alertMatchingDjs, suggestDjsForGig } from "../services/matchingService.js";

const PAGE_SIZE = 12;
const isAdmin = (user) => ["admin", "superadmin"].includes(user.role);

const canManageVenue = (user, venue) =>
  isAdmin(user) ||
  String(venue.createdBy) === String(user._id) ||
  (venue.claimedBy && String(venue.claimedBy) === String(user._id));

// ============================== PUBLIC (recherche d'offres) ==============================

// @desc    Offres ouvertes à venir (filtres : texte, style, niveau)
// @route   GET /api/gigs?page=&search=&style=&level=
// @access  Public
const getGigs = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const filter = { status: "open", date: { $gte: new Date() } };

  if (GIG_LEVELS.includes(req.query.level)) filter.level = req.query.level;
  if (req.query.sos === "1") filter.isSos = true; // IDEA-032
  if (req.query.openDecks === "1") filter.isOpenDecks = true; // IDEA-037
  if (req.query.style) {
    const rx = new RegExp(
      String(req.query.style).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );
    filter.musicStyles = rx;
  }
  if (req.query.search) {
    const rx = new RegExp(
      String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );
    filter.title = rx;
  }

  const total = await Gig.countDocuments(filter);
  const gigs = await Gig.find(filter)
    .populate("venue", "name type city country verificationStatus")
    .sort({ isSos: -1, date: 1 }) // SOS en tête (IDEA-032)
    .skip((page - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE);

  // Compteur public « soirées sauvées » (IDEA-032) : candidatures ACCEPTÉES
  // sur des offres SOS — données réelles uniquement. Mis en CACHE 5 min
  // (audit §3.1) : ce scan tournait à CHAQUE affichage de la liste publique.
  const { cached } = await import("../utils/ttlCache.js");
  const sosSaved = await cached("gigs:sosSaved", 5 * 60 * 1000, async () => {
    const sosGigIds = await Gig.find({ isSos: true }).distinct("_id");
    return sosGigIds.length
      ? await Application.countDocuments({ gig: { $in: sosGigIds }, status: "accepted" })
      : 0;
  });

  // Offres promues (§8, DEC-084) : badge « Sponsorisé » explicite — aucune
  // influence sur quoi que ce soit d'autre que le placement.
  let sponsoredGigIds = new Set();
  if (gigs.length) {
    const { default: SponsoredCampaign } = await import("../models/SponsoredCampaignModel.js");
    const activeCampaigns = await SponsoredCampaign.find({
      gig: { $in: gigs.map((g) => g._id) },
      placement: "gig",
      status: "active",
      endAt: { $gt: new Date() },
    })
      .select("gig")
      .lean();
    sponsoredGigIds = new Set(activeCampaigns.map((c) => String(c.gig)));
    if (activeCampaigns.length) {
      SponsoredCampaign.updateMany(
        { _id: { $in: activeCampaigns.map((c) => c._id) } },
        { $inc: { "stats.impressions": 1 } }
      ).catch(() => {});
    }
  }
  const withFlags = gigs.map((gig) => ({
    ...gig.toObject(),
    sponsored: sponsoredGigIds.has(String(gig._id)) || undefined,
  }));

  res.json({ gigs: withFlags, page, pages: Math.ceil(total / PAGE_SIZE) || 1, total, sosSaved });
});

// @desc    Détail d'une offre
// @route   GET /api/gigs/:id
// @access  Public
const getGig = asyncHandler(async (req, res) => {
  const gig = await Gig.findById(req.params.id).populate(
    "venue",
    "name type city country address coverPhoto verificationStatus soundSystem djGear"
  );
  if (!gig) {
    res.status(404);
    throw new Error("Offre introuvable");
  }
  res.json(gig);
});

// ============================== DJ ==============================

// @desc    Candidater à une offre
// @route   POST /api/gigs/:id/apply
// @access  Privé (DJ)
const applyToGig = asyncHandler(async (req, res) => {
  const gig = await Gig.findById(req.params.id);
  if (!gig || gig.status !== "open") {
    res.status(400);
    throw new Error("Offre introuvable ou fermée");
  }
  if (String(gig.createdBy) === String(req.user._id)) {
    res.status(400);
    throw new Error("Vous ne pouvez pas candidater à votre propre offre");
  }

  const existing = await Application.findOne({
    gig: gig._id,
    dj: req.user._id,
    status: "pending",
  });
  if (existing) {
    res.status(400);
    throw new Error("Vous avez déjà une candidature en attente sur cette offre");
  }

  // Candidature de GROUPE (IDEA-043) : le DJ doit être membre du crew déclaré.
  let crewId;
  if (req.body.crewId) {
    const { default: Crew } = await import("../models/CrewModel.js");
    const crew = await Crew.findOne({ _id: req.body.crewId, members: req.user._id });
    if (!crew) {
      res.status(403);
      throw new Error("Vous n'êtes pas membre de ce crew");
    }
    crewId = crew._id;
  }

  const application = await Application.create({
    gig: gig._id,
    dj: req.user._id,
    message: req.body.message,
    proposedRate: req.body.proposedRate ? Number(req.body.proposedRate) : undefined,
    crew: crewId,
  });

  res.status(201).json({
    message: "Candidature envoyée — l'établissement consultera votre profil.",
    application,
  });
});

// @desc    Mes candidatures (DJ)
// @route   GET /api/gigs/applications/mine
// @access  Privé
const getMyApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({ dj: req.user._id })
    .populate({
      path: "gig",
      select: "title date status venue",
      populate: { path: "venue", select: "name city country" },
    })
    .sort({ createdAt: -1 });
  res.json(applications);
});

// @desc    Retirer ma candidature
// @route   PUT /api/gigs/applications/:id/withdraw
// @access  Privé
const withdrawApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOne({
    _id: req.params.id,
    dj: req.user._id,
    status: "pending",
  });
  if (!application) {
    res.status(404);
    throw new Error("Candidature introuvable ou déjà traitée");
  }
  application.status = "withdrawn";
  await application.save();
  res.json({ message: "Candidature retirée", application });
});

// ============================== PRO (établissements) ==============================

const applyGigBody = (gig, body) => {
  ["title", "startTime", "gearProvided", "transport", "accommodation", "description"].forEach(
    (f) => {
      if (body[f] !== undefined) gig[f] = body[f];
    }
  );
  if (body.date !== undefined) gig.date = new Date(body.date);
  if (body.durationHours !== undefined) gig.durationHours = Number(body.durationHours) || undefined;
  if (body.budget !== undefined) gig.budget = Number(body.budget) || undefined;
  if (GIG_LEVELS.includes(body.level)) gig.level = body.level;
  if (body.musicStyles !== undefined) {
    gig.musicStyles = Array.isArray(body.musicStyles)
      ? body.musicStyles
      : String(body.musicStyles).split(",").map((v) => v.trim()).filter(Boolean);
  }
  if (["open", "closed"].includes(body.status)) gig.status = body.status;
  if (body.isSos !== undefined) gig.isSos = Boolean(body.isSos); // IDEA-032
  if (body.isOpenDecks !== undefined) {
    gig.isOpenDecks = Boolean(body.isOpenDecks); // IDEA-037
    if (gig.isOpenDecks) {
      gig.budget = 0; // scène ouverte = non rémunérée, affiché clairement
      gig.level = "beginner";
    }
  }
};

// @desc    Publier une offre depuis un de mes établissements
// @route   POST /api/gigs
// @access  Pro / Admin
const createGig = asyncHandler(async (req, res) => {
  const venue = await Venue.findById(req.body.venue);
  if (!venue) {
    res.status(404);
    throw new Error("Établissement introuvable");
  }
  if (!canManageVenue(req.user, venue)) {
    res.status(403);
    throw new Error("Vous ne contrôlez pas cet établissement");
  }

  const gig = new Gig({ venue: venue._id, createdBy: req.user._id });
  applyGigBody(gig, req.body);
  await gig.save();

  // Matching (DEC-046) : alerte les DJs pertinents en arrière-plan.
  if (gig.status === "open") alertMatchingDjs(gig, venue);
  // Recherches sauvegardées (IDEA-046) : alerte aussi leurs auteurs.
  if (gig.status === "open") alertSavedSearches(gig, venue).catch(() => {});
  // SOS DJ (IDEA-032) : alerte IMMÉDIATE des DJs de la ville (SSE en place).
  if (gig.status === "open" && gig.isSos) alertSosDjs(gig, venue).catch(() => {});

  res.status(201).json(gig);
});

// SOS DJ (IDEA-032) : notifie tous les DJs actifs au profil public de la
// même ville — remplacement de dernière minute, réactivité maximale.
const alertSosDjs = async (gig, venue) => {
  if (!venue.city) return;
  const { default: User } = await import("../models/UserModel.js");
  const cityRx = new RegExp(
    `^${String(venue.city).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
    "i"
  );
  const djs = await User.find({
    isActive: { $ne: false },
    isProfilePublic: true,
    "profile.city": cityRx,
  })
    .select("_id")
    .limit(500)
    .lean();
  // Audit §3.2 : une seule écriture en masse au lieu de 500 créations série.
  const { notifyBulk } = await import("../services/notificationService.js");
  await notifyBulk(djs.map((dj) => dj._id), {
    type: "gig",
    title: `🆘 SOS remplacement ${venue.city} : ${gig.title} — ${new Date(gig.date).toLocaleDateString("fr-FR")}${gig.budget ? ` · ${gig.budget} €` : ""}. Premier arrivé, premier servi !`,
    link: `/booking/${gig._id}`,
  });
};

// Alerte les utilisateurs dont une recherche sauvegardée correspond à la
// nouvelle offre (texte dans le titre, style, niveau) — IDEA-046.
const alertSavedSearches = async (gig, venue) => {
  const { default: User } = await import("../models/UserModel.js");
  const users = await User.find({
    "savedGigSearches.0": { $exists: true },
    isActive: { $ne: false },
  })
    .select("savedGigSearches")
    .limit(2000)
    .lean();
  const title = gig.title.toLowerCase();
  const styles = (gig.musicStyles || []).map((s) => s.toLowerCase());
  // Audit §3.2 : on collecte les correspondances puis UNE écriture en masse.
  const matchedIds = [];
  for (const user of users) {
    const matches = user.savedGigSearches.some((saved) => {
      const searchOk = !saved.search || title.includes(saved.search.toLowerCase());
      const styleOk =
        !saved.style || styles.some((s) => s.includes(saved.style.toLowerCase()));
      const levelOk = !saved.level || saved.level === gig.level;
      return searchOk && styleOk && levelOk;
    });
    if (matches) {
      matchedIds.push(user._id);
    }
  }
  const { notifyBulk } = await import("../services/notificationService.js");
  await notifyBulk(matchedIds, {
    type: "gig",
    title: `🔔 Nouvelle offre correspondant à votre recherche : ${gig.title} (${venue.city})`,
    link: `/booking/${gig._id}`,
  });
};

// @desc    Mes recherches sauvegardées / en sauvegarder une / en retirer une
// @route   GET|POST /api/gigs/searches, DELETE /api/gigs/searches/:index
// @access  Privé
const getSavedSearches = asyncHandler(async (req, res) => {
  const user = await User_({ req });
  res.json(user.savedGigSearches || []);
});

// Petit helper local : recharge l'utilisateur avec ses recherches.
const User_ = async ({ req }) => {
  const { default: User } = await import("../models/UserModel.js");
  return User.findById(req.user._id).select("savedGigSearches");
};

const saveSearch = asyncHandler(async (req, res) => {
  const user = await User_({ req });
  if ((user.savedGigSearches || []).length >= 5) {
    res.status(400);
    throw new Error("5 recherches sauvegardées maximum — retirez-en une d'abord");
  }
  user.savedGigSearches.push({
    search: String(req.body.search || "").trim().slice(0, 80),
    style: String(req.body.style || "").trim().slice(0, 40),
    level: String(req.body.level || "").trim().slice(0, 20),
  });
  await user.save({ validateBeforeSave: false });
  res.status(201).json(user.savedGigSearches);
});

const deleteSearch = asyncHandler(async (req, res) => {
  const user = await User_({ req });
  const index = Number(req.params.index);
  user.savedGigSearches = (user.savedGigSearches || []).filter((_, i) => i !== index);
  await user.save({ validateBeforeSave: false });
  res.json(user.savedGigSearches);
});

// @desc    DJs suggérés pour une de mes offres (matching — DEC-046)
// @route   GET /api/gigs/:id/matches
// @access  Pro (créateur) / Admin
const getGigMatches = asyncHandler(async (req, res) => {
  const gig = await Gig.findById(req.params.id).populate("venue", "name city country");
  if (!gig) {
    res.status(404);
    throw new Error("Offre introuvable");
  }
  if (String(gig.createdBy) !== String(req.user._id) && !isAdmin(req.user)) {
    res.status(403);
    throw new Error("Cette offre n'est pas la vôtre");
  }
  const matches = await suggestDjsForGig(gig, gig.venue);
  res.json(matches);
});

// @desc    Mes offres (avec compte de candidatures en attente)
// @route   GET /api/gigs/venue/mine
// @access  Pro / Admin
const getMyGigs = asyncHandler(async (req, res) => {
  const gigs = await Gig.find({ createdBy: req.user._id })
    .populate("venue", "name city")
    .sort({ date: -1 })
    .lean();

  const counts = await Application.aggregate([
    { $match: { gig: { $in: gigs.map((g) => g._id) }, status: "pending" } },
    { $group: { _id: "$gig", count: { $sum: 1 } } },
  ]);
  const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  gigs.forEach((g) => (g.pendingApplications = countMap[String(g._id)] || 0));

  res.json(gigs);
});

// @desc    Modifier / fermer une offre
// @route   PUT /api/gigs/:id
// @access  Pro (créateur) / Admin
const updateGig = asyncHandler(async (req, res) => {
  const gig = await Gig.findById(req.params.id);
  if (!gig) {
    res.status(404);
    throw new Error("Offre introuvable");
  }
  if (String(gig.createdBy) !== String(req.user._id) && !isAdmin(req.user)) {
    res.status(403);
    throw new Error("Cette offre n'est pas la vôtre");
  }
  applyGigBody(gig, req.body);
  await gig.save();
  res.json(gig);
});

// @desc    Candidatures d'une de mes offres (profils candidats inclus)
// @route   GET /api/gigs/:id/applications
// @access  Pro (créateur) / Admin
const getGigApplications = asyncHandler(async (req, res) => {
  const gig = await Gig.findById(req.params.id);
  if (!gig) {
    res.status(404);
    throw new Error("Offre introuvable");
  }
  if (String(gig.createdBy) !== String(req.user._id) && !isAdmin(req.user)) {
    res.status(403);
    throw new Error("Cette offre n'est pas la vôtre");
  }
  const applications = await Application.find({ gig: gig._id })
    .populate("dj", "name avatar isProfilePublic profile")
    .populate({
      path: "crew",
      select: "name members",
      populate: { path: "members", select: "name profile.artistName" },
    })
    .sort({ createdAt: -1 });
  res.json(applications);
});

// @desc    Accepter / refuser une candidature
// @route   PUT /api/gigs/applications/:id
// @access  Pro (créateur de l'offre) / Admin
const handleApplication = asyncHandler(async (req, res) => {
  const { decision } = req.body; // "accepted" | "rejected"
  if (!["accepted", "rejected"].includes(decision)) {
    res.status(400);
    throw new Error("Décision invalide");
  }
  const application = await Application.findById(req.params.id).populate("gig");
  if (!application) {
    res.status(404);
    throw new Error("Candidature introuvable");
  }
  if (
    String(application.gig.createdBy) !== String(req.user._id) &&
    !isAdmin(req.user)
  ) {
    res.status(403);
    throw new Error("Cette offre n'est pas la vôtre");
  }
  if (application.status !== "pending") {
    res.status(400);
    throw new Error("Candidature déjà traitée");
  }

  application.status = decision;
  application.handledAt = new Date();
  await application.save();
  res.json({ message: "Candidature traitée", application });
});

// ============================== ADMIN ==============================

// @desc    Toutes les offres (admin)
// @route   GET /api/admin/gigs
// @access  Admin
const getAdminGigs = asyncHandler(async (req, res) => {
  const gigs = await Gig.find()
    .populate("venue", "name city")
    .populate("createdBy", "name email")
    .sort({ createdAt: -1 })
    .limit(200);
  res.json(gigs);
});

// @desc    Fermer une offre (modération — DEC-085)
// @route   PUT /api/admin/gigs/:id/close
// @access  Admin
const closeGig = asyncHandler(async (req, res) => {
  const gig = await Gig.findById(req.params.id);
  if (!gig) {
    res.status(404);
    throw new Error("Offre introuvable");
  }
  if (gig.status === "closed") {
    res.status(400);
    throw new Error("Offre déjà fermée");
  }
  gig.status = "closed";
  await gig.save();
  await logAdminAction(req.user, "gig.close", {
    targetType: "Gig",
    targetId: gig._id,
    details: { title: gig.title },
  });
  res.json({ message: "Offre fermée", gig });
});

// @desc    Supprimer une offre (et ses candidatures)
// @route   DELETE /api/admin/gigs/:id
// @access  Admin
const deleteGig = asyncHandler(async (req, res) => {
  const gig = await Gig.findById(req.params.id);
  if (!gig) {
    res.status(404);
    throw new Error("Offre introuvable");
  }
  await Application.deleteMany({ gig: gig._id });
  await gig.deleteOne();
  await logAdminAction(req.user, "gig.delete", {
    targetType: "Gig",
    targetId: gig._id,
    details: { title: gig.title },
  });
  res.json({ message: "Offre supprimée" });
});

// ============================== AGENDA (IDEA-042) ==============================

// Prestations à afficher : candidatures ACCEPTÉES du DJ + offres de mes
// établissements (pro). Retourne aussi mes jours indisponibles.
const myCalendarEvents = async (user) => {
  const { default: User } = await import("../models/UserModel.js");
  const events = [];

  const applications = await Application.find({ dj: user._id, status: "accepted" })
    .populate({ path: "gig", populate: { path: "venue", select: "name city" } });
  for (const application of applications) {
    const gig = application.gig;
    if (!gig) continue;
    events.push({
      id: String(application._id),
      date: gig.date,
      startTime: gig.startTime || "",
      durationHours: gig.durationHours || 0,
      title: gig.title,
      place: [gig.venue?.name, gig.venue?.city].filter(Boolean).join(" — "),
      kind: "booking",
    });
  }

  if (["pro", "admin", "superadmin"].includes(user.role)) {
    const gigs = await Gig.find({ createdBy: user._id, date: { $gte: new Date(Date.now() - 7 * 86400000) } })
      .populate("venue", "name city");
    for (const gig of gigs) {
      events.push({
        id: String(gig._id),
        date: gig.date,
        startTime: gig.startTime || "",
        durationHours: gig.durationHours || 0,
        title: gig.title,
        place: [gig.venue?.name, gig.venue?.city].filter(Boolean).join(" — "),
        kind: "proGig",
      });
    }
  }

  // Pont Promo Studio (DEC-081, itération 3) : les posts des plans de com
  // apparaissent dans l'agenda — semaine N à partir de la création du plan,
  // jour conseillé par l'IA (fr/en) converti en date réelle.
  try {
    const { default: PromoPlan } = await import("../models/PromoPlanModel.js");
    const DAY_INDEX = {
      dimanche: 0, lundi: 1, mardi: 2, mercredi: 3, jeudi: 4, vendredi: 5, samedi: 6,
      sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6,
    };
    const DAY_MS = 24 * 60 * 60 * 1000;
    const horizon = new Date(Date.now() + 90 * DAY_MS);
    const plans = await PromoPlan.find({
      user: user._id,
      createdAt: { $gte: new Date(Date.now() - 90 * DAY_MS) },
    }).lean();
    for (const plan of plans) {
      const base = new Date(plan.createdAt);
      for (const week of plan.content?.weeks || []) {
        for (const post of week.posts || []) {
          const dayIdx = DAY_INDEX[String(post.day || "").toLowerCase().trim()];
          if (dayIdx === undefined) continue;
          const offset = (dayIdx - base.getDay() + 7) % 7;
          const date = new Date(base.getTime() + ((week.week - 1) * 7 + offset) * DAY_MS);
          if (date < new Date(Date.now() - 7 * DAY_MS) || date > horizon) continue;
          events.push({
            id: `${plan._id}-${week.week}-${post.network}-${dayIdx}`,
            date,
            startTime: "",
            durationHours: 0,
            title: `📣 ${post.network} — ${String(post.idea || "").slice(0, 70)}`,
            place: plan.title || "Plan de com",
            kind: "promoPost",
          });
        }
      }
    }
  } catch {
    // Promo Studio indisponible : l'agenda reste fonctionnel.
  }

  const freshUser = await User.findById(user._id).select("unavailableDates");
  return { events, unavailableDates: freshUser?.unavailableDates || [] };
};

// @desc    Mon agenda : prestations confirmées + indisponibilités
// @route   GET /api/gigs/calendar/mine
// @access  Privé
const getMyCalendar = asyncHandler(async (req, res) => {
  res.json(await myCalendarEvents(req.user));
});

// @desc    Basculer une indisponibilité ("AAAA-MM-JJ")
// @route   PUT /api/gigs/calendar/unavailable
// @access  Privé
const toggleUnavailable = asyncHandler(async (req, res) => {
  const date = String(req.body.date || "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    res.status(400);
    throw new Error("Date invalide (AAAA-MM-JJ)");
  }
  const { default: User } = await import("../models/UserModel.js");
  const user = await User.findById(req.user._id).select("unavailableDates");
  const exists = user.unavailableDates.includes(date);
  await User.updateOne(
    { _id: user._id },
    exists
      ? { $pull: { unavailableDates: date } }
      : { $push: { unavailableDates: { $each: [date], $slice: -200 } } }
  );
  res.json({ date, unavailable: !exists });
});

// @desc    Export iCal de mes prestations (abonnement Google/Apple Calendar)
// @route   GET /api/gigs/calendar/export.ics
// @access  Privé
const exportCalendar = asyncHandler(async (req, res) => {
  const { events } = await myCalendarEvents(req.user);
  const stamp = (date) =>
    new Date(date).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const icsEscape = (value) => String(value || "").replace(/([,;])/g, "\\$1").replace(/\n/g, "\\n");

  const vevents = events
    .map((event) => {
      const start = new Date(event.date);
      if (event.startTime) {
        const [h, m] = event.startTime.split(":").map(Number);
        start.setHours(h || 0, m || 0, 0, 0);
      }
      const end = new Date(start.getTime() + (event.durationHours || 2) * 3600000);
      return [
        "BEGIN:VEVENT",
        `UID:${event.id}@decklab`,
        `DTSTAMP:${stamp(new Date())}`,
        `DTSTART:${stamp(start)}`,
        `DTEND:${stamp(end)}`,
        `SUMMARY:${icsEscape(`🎧 ${event.title}`)}`,
        `LOCATION:${icsEscape(event.place)}`,
        "END:VEVENT",
      ].join("\r\n");
    })
    .join("\r\n");

  res.setHeader("Content-Type", "text/calendar; charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="decklab-agenda.ics"');
  res.send(
    ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//DeckLab//Agenda//FR", vevents, "END:VCALENDAR"].join("\r\n")
  );
});

// @desc    Co-signer la fiche de soirée (IDEA-033) — DJ ou pro, après la date
// @route   PUT /api/gigs/applications/:id/report
// @access  Privé (DJ de la candidature ou gestionnaire du lieu)
const signGigReport = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id).populate({
    path: "gig",
    populate: { path: "venue" },
  });
  if (!application || application.status !== "accepted") {
    res.status(404);
    throw new Error("Candidature acceptée introuvable");
  }
  if (new Date(application.gig.date) > new Date()) {
    res.status(400);
    throw new Error("La fiche de soirée se co-signe après la date de la prestation");
  }

  const isDj = String(application.dj) === String(req.user._id);
  const isPro = application.gig?.venue && canManageVenue(req.user, application.gig.venue);
  if (!isDj && !isPro) {
    res.status(403);
    throw new Error("Accès refusé");
  }

  application.report = application.report || {};
  if (isDj) {
    application.report.djConfirmedAt = application.report.djConfirmedAt || new Date();
    if (req.body.highlights !== undefined) {
      application.report.highlights = String(req.body.highlights).slice(0, 600);
    }
    if (req.body.tracklist !== undefined) {
      application.report.tracklist = String(req.body.tracklist).slice(0, 4000);
    }
  }
  if (isPro) {
    application.report.proConfirmedAt = application.report.proConfirmedAt || new Date();
    if (req.body.attendance !== undefined) {
      application.report.attendance = Math.max(0, Number(req.body.attendance) || 0);
    }
  }
  await application.save();

  // Co-signée : notifie l'autre partie (preuve sociale des deux côtés).
  const cosigned = application.report.djConfirmedAt && application.report.proConfirmedAt;
  if (cosigned) {
    const { notify } = await import("../services/notificationService.js");
    await notify(application.dj, {
      type: "gig",
      title: `✅ Fiche de soirée co-signée avec ${application.gig.venue?.name} — elle apparaît sur votre profil public !`,
      link: "/applications",
    });
  }
  res.json({ report: application.report, cosigned: Boolean(cosigned) });
});

export {
  signGigReport,
  getMyCalendar,
  toggleUnavailable,
  exportCalendar,
  getGigs,
  getGig,
  applyToGig,
  getMyApplications,
  withdrawApplication,
  createGig,
  getGigMatches,
  getMyGigs,
  updateGig,
  getGigApplications,
  handleApplication,
  getAdminGigs,
  closeGig,
  deleteGig,
  getSavedSearches,
  saveSearch,
  deleteSearch,
};
