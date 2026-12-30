import asyncHandler from "../middleware/asyncHandler.js";
import Plan from "../models/PlanModel.js";
import logAdminAction from "../services/adminLogService.js";

// @desc    Offres actives (homepage — source de vérité unique, DEC-019)
// @route   GET /api/plans
// @access  Public
const getPublicPlans = asyncHandler(async (req, res) => {
  // Cache 60 s (audit §7.1) : la page d'accueil et /pricing frappaient Mongo
  // à chaque visite pour des offres qui changent rarement.
  const plans = await cached("plans:public", 60000, () =>
    Plan.find({ isEnabled: true }).sort({ order: 1 }).lean()
  );
  res.json(plans);
});

// @desc    Toutes les offres (admin)
// @route   GET /api/admin/plans
// @access  Admin
const getAdminPlans = asyncHandler(async (req, res) => {
  const plans = await Plan.find().sort({ order: 1 });
  res.json(plans);
});

// @desc    Mettre à jour une offre (noms, accroches, fonctionnalités, quotas…)
// @route   PUT /api/admin/plans/:key
// @access  Admin
const updatePlan = asyncHandler(async (req, res) => {
  const plan = await Plan.findOne({ key: req.params.key });
  if (!plan) {
    res.status(404);
    throw new Error("Offre introuvable — lancez le seed des offres");
  }

  const fields = ["nameFr", "nameEn", "taglineFr", "taglineEn", "order", "priceMonthly", "yearlyFreeMonths"];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) plan[f] = req.body[f];
  });
  ["featuresFr", "featuresEn"].forEach((f) => {
    if (req.body[f] !== undefined) {
      plan[f] = Array.isArray(req.body[f])
        ? req.body[f]
        : String(req.body[f])
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean);
    }
  });
  if (req.body.quotas !== undefined && typeof req.body.quotas === "object") {
    plan.quotas = req.body.quotas;
  }
  if (req.body.isEnabled !== undefined) plan.isEnabled = Boolean(req.body.isEnabled);
  if (req.body.isFeatured !== undefined) plan.isFeatured = Boolean(req.body.isFeatured);

  await plan.save();
  cacheDel("plan:"); // offres modifiées → caches invalidés (audit §7.1)
  cacheDel("plans:public");
  await logAdminAction(req.user, "plan.update", {
    targetType: "Plan",
    targetId: plan.key,
    details: { nameFr: plan.nameFr, isEnabled: plan.isEnabled },
  });

  res.json(plan);
});

// @desc    Créer une offre personnalisée (en plus des offres de base)
// @route   POST /api/admin/plans
// @access  Admin
const createPlan = asyncHandler(async (req, res) => {
  const key = String(req.body.key || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40);
  if (key.length < 2) {
    res.status(400);
    throw new Error("Clé d'offre invalide (2 caractères minimum : minuscules, chiffres, _)");
  }
  if (await Plan.exists({ key })) {
    res.status(409);
    throw new Error("Une offre avec cette clé existe déjà");
  }
  if (!["dj", "venue"].includes(req.body.audience)) {
    res.status(400);
    throw new Error("Public invalide (dj ou venue)");
  }
  if (!req.body.nameFr || !req.body.nameEn) {
    res.status(400);
    throw new Error("Nom FR et nom EN requis");
  }

  cacheDel("plan:");
  cacheDel("plans:public");
  const plan = await Plan.create({
    key,
    audience: req.body.audience,
    nameFr: String(req.body.nameFr).trim(),
    nameEn: String(req.body.nameEn).trim(),
    taglineFr: req.body.taglineFr,
    taglineEn: req.body.taglineEn,
    priceMonthly: Number(req.body.priceMonthly) || 0,
    yearlyFreeMonths: Math.min(Math.max(Number(req.body.yearlyFreeMonths) || 0, 0), 3),
    order: Number(req.body.order) || 99,
    isEnabled: req.body.isEnabled !== false,
    featuresFr: String(req.body.featuresFr || "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
    featuresEn: String(req.body.featuresEn || "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
  });

  await logAdminAction(req.user, "plan.create", {
    targetType: "Plan",
    targetId: plan.key,
    details: { nameFr: plan.nameFr, audience: plan.audience },
  });
  res.status(201).json(plan);
});

// @desc    Supprimer une offre personnalisée (jamais une offre de base,
//          jamais une offre avec des abonnés actifs — la désactiver sinon)
// @route   DELETE /api/admin/plans/:key
// @access  Admin
const deletePlan = asyncHandler(async (req, res) => {
  const { PLAN_KEYS } = await import("../models/PlanModel.js");
  const key = req.params.key;
  if (PLAN_KEYS.includes(key)) {
    res.status(400);
    throw new Error("Les offres de base ne peuvent pas être supprimées — désactivez-les");
  }
  const plan = await Plan.findOne({ key });
  if (!plan) {
    res.status(404);
    throw new Error("Offre introuvable");
  }
  const { default: User } = await import("../models/UserModel.js");
  const subscribers = await User.countDocuments({
    "subscription.plan": key,
    "subscription.status": "active",
  });
  if (subscribers > 0) {
    res.status(409);
    throw new Error(
      `${subscribers} abonné(s) actif(s) sur cette offre — désactivez-la plutôt que de la supprimer`
    );
  }
  await plan.deleteOne();
  cacheDel("plan:");
  cacheDel("plans:public");
  await logAdminAction(req.user, "plan.delete", {
    targetType: "Plan",
    targetId: key,
    details: { nameFr: plan.nameFr },
  });
  res.json({ message: "Offre supprimée" });
});

export { getPublicPlans, getAdminPlans, updatePlan, createPlan, deletePlan };
