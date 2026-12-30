// controllers/sponsorController.js — campagnes sponsorisées des établissements
// (CLAUDE.md §8, DEC-083). Un pro achète une mise en avant de SA fiche pour
// 7/14/30 jours ; la campagne s'active à l'encaissement MobuPay (webhook).
// Le paiement n'influe JAMAIS sur avis, note ou vérification (§8).
import crypto from "crypto";
import asyncHandler from "../middleware/asyncHandler.js";
import SponsoredCampaign from "../models/SponsoredCampaignModel.js";
import Payment from "../models/PaymentModel.js";
import Venue from "../models/VenueModel.js";
import Setting from "../models/SettingModel.js";
import { createPaymentLink, eurToXpf, isSandbox } from "../services/mobupayService.js";
import { cached } from "../utils/ttlCache.js";
import { notify } from "../services/notificationService.js";
import logAdminAction from "../services/adminLogService.js";

const DURATIONS = [7, 14, 30];
const isAdmin = (user) => ["admin", "superadmin"].includes(user.role);

// Tarif configurable depuis l'admin (Setting "sponsor.pricePerDayEur") — §9 :
// offres et quotas configurables. Défaut : 2 €/jour.
const getPricePerDay = () =>
  cached(`setting:sponsor.pricePerDayEur`, 60_000, async () => {
    const setting = await Setting.findOne({ key: "sponsor.pricePerDayEur" }).lean();
    const value = Number(setting?.value);
    return Number.isFinite(value) && value > 0 ? value : 2;
  });

const canSponsorVenue = (user, venue) =>
  isAdmin(user) ||
  String(venue.createdBy) === String(user._id) ||
  (venue.claimedBy && String(venue.claimedBy) === String(user._id)) ||
  (venue.managers || []).some((m) => String(m) === String(user._id));

// @desc    Tarifs et durées disponibles
// @route   GET /api/sponsor/config
// @access  Pro / Admin
const getSponsorConfig = asyncHandler(async (req, res) => {
  const pricePerDayEur = await getPricePerDay();
  res.json({
    pricePerDayEur,
    durations: DURATIONS.map((days) => ({
      days,
      priceEur: Math.round(pricePerDayEur * days * 100) / 100,
    })),
  });
});

// @desc    Lancer le paiement d'une campagne (MobuPay, comme les abonnements)
// @route   POST /api/sponsor/checkout { venueId, days }
// @access  Pro / Admin
const checkoutSponsor = asyncHandler(async (req, res) => {
  const days = Number(req.body.days);
  if (!DURATIONS.includes(days)) {
    res.status(400);
    throw new Error("Durée invalide (7, 14 ou 30 jours)");
  }
  const placement = ["map", "news", "gig"].includes(req.body.placement)
    ? req.body.placement
    : "map";
  const venue = await Venue.findById(req.body.venueId);
  if (!venue || !venue.isPublished) {
    res.status(404);
    throw new Error("Établissement introuvable");
  }
  if (!canSponsorVenue(req.user, venue)) {
    res.status(403);
    throw new Error("Vous ne contrôlez pas cette fiche");
  }
  // Placement "gig" : l'offre promue doit appartenir à la fiche et être ouverte.
  let gig = null;
  if (placement === "gig") {
    const { default: Gig } = await import("../models/GigModel.js");
    gig = await Gig.findOne({ _id: req.body.gigId, venue: venue._id, status: "open" });
    if (!gig) {
      res.status(400);
      throw new Error("Sélectionnez une offre OUVERTE de cet établissement à promouvoir");
    }
  }
  // Une seule campagne en cours par fiche ET par emplacement.
  const existing = await SponsoredCampaign.findOne({
    venue: venue._id,
    placement,
    $or: [
      { status: "active", endAt: { $gt: new Date() } },
      { status: "pending", createdAt: { $gt: new Date(Date.now() - 60 * 60 * 1000) } },
    ],
  });
  if (existing) {
    res.status(400);
    throw new Error(
      existing.status === "active"
        ? "Cette fiche a déjà une campagne en cours — attendez sa fin pour la prolonger"
        : "Un paiement de campagne est déjà en attente pour cette fiche"
    );
  }

  const pricePerDayEur = await getPricePerDay();
  const priceEur = Math.round(pricePerDayEur * days * 100) / 100;
  const amountXpf = eurToXpf(priceEur);
  const reference = `DL-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

  const campaign = await SponsoredCampaign.create({
    venue: venue._id,
    owner: req.user._id,
    placement,
    gig: gig?._id,
    days,
    priceEur,
    amountXpf,
    paymentRef: reference,
  });
  const payment = await Payment.create({
    user: req.user._id,
    type: "sponsor",
    plan: `sponsor_${days}j`,
    reference,
    amountXpf,
    priceEur,
    sandbox: isSandbox(),
  });

  const clientUrl = process.env.CLIENT_URL || "http://localhost:3000";
  const serverUrl = process.env.PUBLIC_SERVER_URL || "http://localhost:5000";
  let link;
  try {
    link = await createPaymentLink({
      amountXpf,
      reference,
      redirectUrl: `${clientUrl}/payment/result?ref=${reference}`,
      failureRedirectUrl: `${clientUrl}/payment/result?ref=${reference}`,
      notificationUrl: `${serverUrl}/api/payments/webhook`,
    });
  } catch (error) {
    payment.status = "failed";
    await payment.save();
    campaign.status = "cancelled";
    campaign.cancelReason = "Échec de création du paiement";
    await campaign.save();
    res.status(error.statusCode || 502);
    throw new Error(error.message);
  }
  if (link.paymentId) {
    payment.mobupayPaymentId = link.paymentId;
    await payment.save();
  }
  res.json({ checkoutUrl: link.checkoutUrl, reference, amountXpf, priceEur });
});

// Active la campagne à l'encaissement — appelé par paymentController
// (webhook/relecture), JAMAIS directement par une route.
export const activateSponsorCampaign = async (payment) => {
  const campaign = await SponsoredCampaign.findOne({
    paymentRef: payment.reference,
    status: "pending",
  }).populate("venue", "name");
  if (!campaign) return; // déjà activée (idempotence webhook) ou annulée
  campaign.status = "active";
  campaign.startAt = new Date();
  campaign.endAt = new Date(Date.now() + campaign.days * 24 * 60 * 60 * 1000);
  await campaign.save();
  await notify(campaign.owner, {
    type: "sponsor",
    title: `📣 Campagne activée : « ${campaign.venue?.name} » est mis en avant ${campaign.days} jours`,
    link: "/pro/etablissements",
  });
  console.log(`[sponsor] Campagne activée (${payment.reference}, ${campaign.days} j)`);
};

// @desc    Encarts sponsorisés des actualités (placement "news", §8)
// @route   GET /api/sponsor/public/news
// @access  Public
const getPublicNewsSponsors = asyncHandler(async (req, res) => {
  const campaigns = await SponsoredCampaign.find({
    placement: "news",
    status: "active",
    endAt: { $gt: new Date() },
  })
    .populate("venue", "name type city country coverPhoto")
    .sort({ startAt: -1 })
    .limit(3)
    .lean();
  const visible = campaigns.filter((c) => c.venue);
  if (visible.length) {
    SponsoredCampaign.updateMany(
      { _id: { $in: visible.map((c) => c._id) } },
      { $inc: { "stats.impressions": 1 } }
    ).catch(() => {});
  }
  res.json(
    visible.map((c) => ({
      id: c._id,
      venue: c.venue,
    }))
  );
});

// @desc    Mes campagnes (pro) — toutes les fiches que je contrôle
// @route   GET /api/sponsor/mine
// @access  Pro / Admin
const getMyCampaigns = asyncHandler(async (req, res) => {
  const campaigns = await SponsoredCampaign.find({ owner: req.user._id })
    .populate("venue", "name city")
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  res.json(campaigns);
});

// @desc    Toutes les campagnes (admin) — les expirées passent « ended »
// @route   GET /api/sponsor/admin
// @access  Admin
const getAdminCampaigns = asyncHandler(async (req, res) => {
  // Clôture paresseuse des campagnes expirées (pas de cron dédié nécessaire).
  await SponsoredCampaign.updateMany(
    { status: "active", endAt: { $lte: new Date() } },
    { status: "ended" }
  );
  const campaigns = await SponsoredCampaign.find()
    .populate("venue", "name city country")
    .populate("owner", "name email")
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();
  res.json(campaigns);
});

// @desc    Annuler une campagne (admin — abus, fiche dépubliée…)
// @route   PUT /api/sponsor/admin/:id/cancel { reason }
// @access  Admin
const cancelCampaign = asyncHandler(async (req, res) => {
  const campaign = await SponsoredCampaign.findById(req.params.id).populate("venue", "name");
  if (!campaign) {
    res.status(404);
    throw new Error("Campagne introuvable");
  }
  if (!["pending", "active"].includes(campaign.status)) {
    res.status(400);
    throw new Error("Cette campagne est déjà terminée ou annulée");
  }
  campaign.status = "cancelled";
  campaign.cancelledBy = req.user._id;
  campaign.cancelReason = String(req.body.reason || "").trim().slice(0, 300);
  await campaign.save();
  await logAdminAction(req.user, "sponsor.cancel", {
    targetType: "SponsoredCampaign",
    targetId: campaign._id,
    details: { venue: campaign.venue?.name, reason: campaign.cancelReason },
  });
  res.json({ message: "Campagne annulée", campaign });
});

export {
  getSponsorConfig,
  checkoutSponsor,
  getMyCampaigns,
  getAdminCampaigns,
  cancelCampaign,
  getPublicNewsSponsors,
};
