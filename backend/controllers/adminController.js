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
  getUsers,
  updateUserRole,
  toggleUserActive,
  deleteUser,
  getSettings,
  upsertSetting,
  getAdminLogs,
};
