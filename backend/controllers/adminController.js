import asyncHandler from "../middleware/asyncHandler.js";
import User, { ALL_ROLES } from "../models/UserModel.js";
import Setting from "../models/SettingModel.js";
import AdminLog from "../models/AdminLogModel.js";
import Venue from "../models/VenueModel.js";
import Gig from "../models/GigModel.js";
import Application from "../models/ApplicationModel.js";
import Course from "../models/CourseModel.js";
import Review from "../models/ReviewModel.js";
import Report from "../models/ReportModel.js";
import Payment from "../models/PaymentModel.js";
import NewsletterSubscriber from "../models/NewsletterSubscriberModel.js";
import Party from "../models/PartyModel.js";
import Claim from "../models/ClaimModel.js";
import ResourceLink from "../models/ResourceLinkModel.js";
import logAdminAction from "../services/adminLogService.js";
import { cacheDel } from "../utils/ttlCache.js";

// File « À traiter » (DEC-080) : tout ce qui attend une action humaine.
// Partagé entre le dashboard et les badges de la sidebar.
const getPendingBlock = async () => {
  const [reports, claims, resourceProposals, deadLinks, venuesToReview] = await Promise.all([
    Report.countDocuments({ status: "pending" }),
    Claim.countDocuments({ status: "pending" }),
    ResourceLink.countDocuments({ status: "pending" }),
    ResourceLink.countDocuments({
      status: "approved",
      $or: [{ "lastCheck.ok": false }, { "brokenBy.0": { $exists: true } }],
    }),
    Venue.countDocuments({ isPublished: false }),
  ]);
  return {
    reports,
    claims,
    resourceProposals,
    deadLinks,
    venuesToReview,
    total: reports + claims + resourceProposals + deadLinks + venuesToReview,
  };
};

// @desc    Compteurs « à traiter » seuls — léger, pollable par la sidebar
// @route   GET /api/admin/pending
// @access  Admin
const getPendingCounts = asyncHandler(async (req, res) => {
  res.json(await getPendingBlock());
});

// @desc    Santé système (DEC-082) : état des services et des secrets,
//          derniers balayages, process — la salle des machines de l'opérateur.
// @route   GET /api/admin/health
// @access  Admin
const getSystemHealth = asyncHandler(async (req, res) => {
  const mongoose = (await import("mongoose")).default;
  const { getLinkCheckStatus } = await import("../services/linkCheckService.js");
  const { getPromoSweepStatus } = await import("../services/promoReminderService.js");

  // Ping MongoDB chronométré.
  let dbPingMs = null;
  try {
    const start = Date.now();
    await mongoose.connection.db.admin().ping();
    dbPingMs = Date.now() - start;
  } catch {
    dbPingMs = -1;
  }

  const envPresent = (key) => Boolean(process.env[key]);
  res.json({
    db: {
      state: ["déconnecté", "connecté", "connexion…", "déconnexion…"][mongoose.connection.readyState] || "inconnu",
      pingMs: dbPingMs,
    },
    env: {
      NODE_ENV: process.env.NODE_ENV || "(non défini)",
      JWT_SECRET: envPresent("JWT_SECRET"),
      CLAUDE_KEY: envPresent("CLAUDE_KEY"),
      SMTP_HOST: envPresent("SMTP_HOST"),
      TURNSTILE_SECRET_KEY: envPresent("TURNSTILE_SECRET_KEY"),
      MOBUPAY_WEBHOOK_SECRET: envPresent("MOBUPAY_WEBHOOK_SECRET"),
      MAPBOX_TOKEN: envPresent("MAPBOX_TOKEN"),
      YOUTUBE_API_KEY: envPresent("YOUTUBE_API_KEY"),
      PROMO_SMTP_KEY: envPresent("PROMO_SMTP_KEY"),
      DNS_SERVERS: envPresent("DNS_SERVERS"),
      VAPID_PUBLIC_KEY: envPresent("VAPID_PUBLIC_KEY"),
      VAPID_PRIVATE_KEY: envPresent("VAPID_PRIVATE_KEY"),
    },
    sweeps: {
      linkCheck: getLinkCheckStatus(),
      promoSweep: getPromoSweepStatus(),
      backup: (await import("../services/backupService.js")).getBackupStatus(),
      backupEnabled: process.env.BACKUP_ENABLED === "true",
    },
    // Chaîne audio locale (§2, DEC-086) : venv Python/Demucs + FFmpeg.
    audioTools: await (await import("../services/audioToolsService.js")).probeAudioTools(),
    process: {
      uptimeSec: Math.round(process.uptime()),
      memoryMb: Math.round(process.memoryUsage().rss / 1024 / 1024),
      node: process.version,
      pid: process.pid,
    },
  });
});

// @desc    Statistiques de revenus (DEC-087) : 12 mois par source, MRR
//          approché, conversion essai→payant, abonnements expirant sous 7 j.
// @route   GET /api/admin/revenue
// @access  Admin
const getRevenueStats = asyncHandler(async (req, res) => {
  const { default: Payment } = await import("../models/PaymentModel.js");
  const { default: Plan } = await import("../models/PlanModel.js");
  const User = (await import("../models/UserModel.js")).default;

  const since = new Date();
  since.setMonth(since.getMonth() - 11);
  since.setDate(1);
  since.setHours(0, 0, 0, 0);

  const [byMonth, activeByPlan, plans, trials, trialConverted, expiring] = await Promise.all([
    Payment.aggregate([
      { $match: { status: { $in: ["captured", "refunded"] }, createdAt: { $gte: since } } },
      {
        $group: {
          _id: {
            month: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
            type: "$type",
          },
          totalEur: { $sum: "$priceEur" },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.month": 1 } },
    ]),
    User.aggregate([
      { $match: { "subscription.status": "active", "subscription.until": { $gt: new Date() } } },
      { $group: { _id: "$subscription.plan", count: { $sum: 1 } } },
    ]),
    Plan.find().select("key priceMonthly").lean(),
    User.countDocuments({ trialUsed: true }),
    User.countDocuments({
      trialUsed: true,
      "subscription.status": "active",
      "subscription.lastPaymentRef": { $ne: "TRIAL" },
    }),
    User.find({
      "subscription.status": "active",
      "subscription.until": {
        $gt: new Date(),
        $lt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    })
      .select("name email subscription.plan subscription.until")
      .sort({ "subscription.until": 1 })
      .limit(20)
      .lean(),
  ]);

  // 12 mois complets, zéros inclus.
  const months = [];
  const cursor = new Date(since);
  for (let i = 0; i < 12; i++) {
    const key = cursor.toISOString().slice(0, 7);
    const entry = { month: key, subscription: 0, credits: 0, sponsor: 0, total: 0 };
    byMonth
      .filter((r) => r._id.month === key)
      .forEach((r) => {
        entry[r._id.type] = Math.round(r.totalEur * 100) / 100;
        entry.total += r.totalEur;
      });
    entry.total = Math.round(entry.total * 100) / 100;
    months.push(entry);
    cursor.setMonth(cursor.getMonth() + 1);
  }

  const priceByPlan = Object.fromEntries(plans.map((p) => [p.key, Number(p.priceMonthly) || 0]));
  const mrr = activeByPlan.reduce(
    (sum, row) => sum + (priceByPlan[row._id] || 0) * row.count,
    0
  );

  res.json({
    months,
    mrr: Math.round(mrr * 100) / 100,
    activeByPlan: activeByPlan.map((r) => ({ plan: r._id, count: r.count })),
    trial: {
      total: trials,
      converted: trialConverted,
      pct: trials > 0 ? Math.round((trialConverted / trials) * 100) : 0,
    },
    expiring: expiring.map((u) => ({
      name: u.name,
      email: u.email,
      plan: u.subscription?.plan,
      until: u.subscription?.until,
    })),
  });
});

// @desc    Recherche globale admin (DEC-082) : sauter directement sur un
//          utilisateur, un article, une fiche ou une ressource.
// @route   GET /api/admin/search?q=
// @access  Admin
const globalAdminSearch = asyncHandler(async (req, res) => {
  const q = String(req.query.q || "").trim().slice(0, 60);
  if (q.length < 2) return res.json({ users: [], articles: [], venues: [], resources: [] });
  const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");

  const { default: Article } = await import("../models/ArticleModel.js");
  const [users, articles, venues, resources] = await Promise.all([
    User.find({ $or: [{ name: rx }, { email: rx }] }).select("name email role").limit(5).lean(),
    Article.find({ title: rx }).select("title slug status").limit(5).lean(),
    Venue.find({ name: rx }).select("name city type").limit(5).lean(),
    ResourceLink.find({ title: rx }).select("title status").limit(5).lean(),
  ]);
  res.json({ users, articles, venues, resources });
});

const PAGE_SIZE = 20;

// Règles de rôles (DEC-016) :
// - un admin ne peut pas modifier un superadmin ;
// - seul un superadmin peut attribuer/retirer admin ou superadmin ;
// - personne ne se rétrograde soi-même (anti-verrouillage).
const canManageTarget = (actor, target) =>
  !(target.role === "superadmin" && actor.role !== "superadmin");

// @desc    Statistiques réelles du dashboard
// @route   GET /api/admin/stats
// @access  Admin
const getDashboardStats = asyncHandler(async (req, res) => {
  const [total, verified, active, byRole, last7days] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isEmailVerified: true }),
    User.countDocuments({ isActive: { $ne: false } }),
    User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
    User.countDocuments({
      createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
    }),
  ]);

  // Indicateurs de TOUTE la plateforme (DEC-052) — chiffres réels uniquement.
  const sevenDays = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const [
    venuesTotal,
    venuesVerified,
    gigsOpen,
    applicationsPending,
    coursesPublished,
    reviewsPublished,
    reportsPending,
    subscribers,
    partiesOpen,
    payments,
  ] = await Promise.all([
    Venue.countDocuments({ isPublished: true }),
    Venue.countDocuments({ verificationStatus: "verified" }),
    Gig.countDocuments({ status: "open", date: { $gte: new Date() } }),
    Application.countDocuments({ status: "pending" }),
    Course.countDocuments({ status: "published" }),
    Review.countDocuments({ status: "published" }),
    Report.countDocuments({ status: "pending" }),
    NewsletterSubscriber.countDocuments(),
    Party.countDocuments({ status: "open", expiresAt: { $gt: new Date() } }),
    Payment.aggregate([
      { $match: { status: "captured" } },
      {
        $group: {
          _id: null,
          count: { $sum: 1 },
          totalXpf: { $sum: "$amountXpf" },
          last7: { $sum: { $cond: [{ $gte: ["$createdAt", sevenDays] }, 1, 0] } },
        },
      },
    ]),
  ]);

  // Séries hebdomadaires (8 semaines) pour les mini-graphiques (IDEA-046).
  const weekMs = 7 * 24 * 60 * 60 * 1000;
  const since8w = new Date(Date.now() - 8 * weekMs);
  const [signupDates, paymentDocs] = await Promise.all([
    User.find({ createdAt: { $gte: since8w } }).select("createdAt").lean(),
    (await import("../models/PaymentModel.js")).default
      .find({ status: "captured", createdAt: { $gte: since8w } })
      .select("createdAt priceEur")
      .lean(),
  ]);
  const weekIndex = (date) =>
    Math.min(7, Math.max(0, 7 - Math.floor((Date.now() - new Date(date).getTime()) / weekMs)));
  const signupSeries = new Array(8).fill(0);
  signupDates.forEach((u) => (signupSeries[weekIndex(u.createdAt)] += 1));
  const revenueSeries = new Array(8).fill(0);
  paymentDocs.forEach((p) => (revenueSeries[weekIndex(p.createdAt)] += p.priceEur || 0));

  res.json({
    pending: await getPendingBlock(), // file « À traiter » (DEC-080)
    series: {
      signups: signupSeries,
      revenue: revenueSeries.map((v) => Math.round(v * 100) / 100),
    },
    users: {
      total,
      verified,
      active,
      last7days,
      byRole: Object.fromEntries(byRole.map((r) => [r._id, r.count])),
    },
    platform: {
      venuesTotal,
      venuesVerified,
      gigsOpen,
      applicationsPending,
      coursesPublished,
      reviewsPublished,
      reportsPending,
      subscribers,
      partiesOpen,
      paymentsCaptured: payments[0]?.count || 0,
      paymentsXpf: payments[0]?.totalXpf || 0,
      paymentsLast7: payments[0]?.last7 || 0,
    },
  });
});

// @desc    Liste paginée des utilisateurs (recherche + filtres)
// @route   GET /api/admin/users?page=&search=&role=&verified=
// @access  Admin
const getUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const filter = {};

  if (req.query.search) {
    const rx = new RegExp(
      String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );
    filter.$or = [{ name: rx }, { email: rx }];
  }
  if (req.query.role && ALL_ROLES.includes(req.query.role)) {
    filter.role = req.query.role;
  }
  if (req.query.verified === "true") filter.isEmailVerified = true;
  if (req.query.verified === "false") filter.isEmailVerified = false;

  const total = await User.countDocuments(filter);
  // Projection stricte (audit sécurité) : jamais de sessions (jti vivants),
  // de hashes de tokens ni de données volumineuses dans la liste admin.
  const users = await User.find(filter)
    .select(
      "-sessions -emailVerificationToken -emailVerificationExpire -resetPasswordToken -resetPasswordExpire -savedGigSearches -unavailableDates -gamify -emailPrefs -preferences"
    )
    .sort({ createdAt: -1 })
    .skip((page - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE)
    .lean();

  res.json({ users, page, pages: Math.ceil(total / PAGE_SIZE) || 1, total });
});

// @desc    Changer le rôle d'un utilisateur
// @route   PUT /api/admin/users/:id/role
// @access  Admin (admin/superadmin selon les règles DEC-016)
const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!ALL_ROLES.includes(role)) {
    res.status(400);
    throw new Error("Rôle invalide");
  }

  const target = await User.findById(req.params.id);
  if (!target) {
    res.status(404);
    throw new Error("Utilisateur introuvable");
  }
  if (String(target._id) === String(req.user._id)) {
    res.status(400);
    throw new Error("Vous ne pouvez pas modifier votre propre rôle");
  }
  if (!canManageTarget(req.user, target)) {
    res.status(403);
    throw new Error("Seul un superadmin peut modifier un superadmin");
  }
  if (
    ["admin", "superadmin"].includes(role) &&
    req.user.role !== "superadmin"
  ) {
    res.status(403);
    throw new Error("Seul un superadmin peut attribuer un rôle administratif");
  }

  const before = target.role;
  target.role = role;
  await target.save({ validateBeforeSave: false });
  await logAdminAction(req.user, "user.role.update", {
    targetType: "User",
    targetId: target._id,
    details: { email: target.email, before, after: role },
  });

  res.json({ message: "Rôle mis à jour", user: target });
});

// @desc    Activer / désactiver un compte
// @route   PUT /api/admin/users/:id/active
// @access  Admin
const toggleUserActive = asyncHandler(async (req, res) => {
  const target = await User.findById(req.params.id);
  if (!target) {
    res.status(404);
    throw new Error("Utilisateur introuvable");
  }
  if (String(target._id) === String(req.user._id)) {
    res.status(400);
    throw new Error("Vous ne pouvez pas désactiver votre propre compte");
  }
  if (!canManageTarget(req.user, target)) {
    res.status(403);
    throw new Error("Seul un superadmin peut modifier un superadmin");
  }

  target.isActive = target.isActive === false;
  // Audit 2026-12-30 (faille #4) : désactiver un compte RÉVOQUE toutes ses
  // sessions — l'accès est coupé immédiatement, pas dans 30 jours.
  if (target.isActive === false) target.sessions = [];
  await target.save({ validateBeforeSave: false });
  await logAdminAction(req.user, "user.active.toggle", {
    targetType: "User",
    targetId: target._id,
    details: { email: target.email, isActive: target.isActive },
  });

  res.json({ message: "Statut mis à jour", user: target });
});

// @desc    Supprimer un compte (protection contre les suppressions accidentelles)
// @route   DELETE /api/admin/users/:id
// @access  Superadmin uniquement
const deleteUser = asyncHandler(async (req, res) => {
  if (req.user.role !== "superadmin") {
    res.status(403);
    throw new Error("Seul un superadmin peut supprimer un compte");
  }
  const target = await User.findById(req.params.id);
  if (!target) {
    res.status(404);
    throw new Error("Utilisateur introuvable");
  }
  if (String(target._id) === String(req.user._id)) {
    res.status(400);
    throw new Error("Vous ne pouvez pas supprimer votre propre compte");
  }
  if (target.role === "superadmin") {
    res.status(403);
    throw new Error("Un compte superadmin ne peut pas être supprimé depuis l'interface");
  }

  await target.deleteOne();
  await logAdminAction(req.user, "user.delete", {
    targetType: "User",
    targetId: target._id,
    details: { email: target.email, role: target.role },
  });

  res.json({ message: "Compte supprimé" });
});

// @desc    Paramètres généraux
// @route   GET /api/admin/settings
// @access  Admin
const getSettings = asyncHandler(async (req, res) => {
  const settings = await Setting.find().sort({ key: 1 });
  res.json(settings);
});

// @desc    Créer ou mettre à jour un paramètre
// @route   PUT /api/admin/settings/:key
// @access  Admin
const upsertSetting = asyncHandler(async (req, res) => {
  const key = String(req.params.key).toLowerCase();
  const { value, description } = req.body;
  if (value === undefined) {
    res.status(400);
    throw new Error("La valeur est requise");
  }

  const setting = await Setting.findOneAndUpdate(
    { key },
    { key, value, description, updatedBy: req.user._id },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
  await logAdminAction(req.user, "setting.upsert", {
    targetType: "Setting",
    targetId: key,
    details: { value },
  });

  cacheDel("setting:"); // réglage modifié → cache invalidé (audit §7.1)
  res.json(setting);
});

// @desc    Journal d'administration (paginé)
// @route   GET /api/admin/logs?page=
// @access  Admin
const getAdminLogs = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const total = await AdminLog.countDocuments();
  const logs = await AdminLog.find()
    .sort({ createdAt: -1 })
    .skip((page - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE);

  res.json({ logs, page, pages: Math.ceil(total / PAGE_SIZE) || 1, total });
});

export {
  getDashboardStats,
  getPendingCounts,
  getSystemHealth,
  globalAdminSearch,
  getRevenueStats,
  getUsers,
  updateUserRole,
  toggleUserActive,
  deleteUser,
  getSettings,
  upsertSetting,
  getAdminLogs,
};
