import asyncHandler from "../middleware/asyncHandler.js";
import Plan from "../models/PlanModel.js";
import logAdminAction from "../services/adminLogService.js";

// @desc    Offres actives (homepage — source de vérité unique, DEC-019)
// @route   GET /api/plans
// @access  Public
const getPublicPlans = asyncHandler(async (req, res) => {
  const plans = await Plan.find({ isEnabled: true }).sort({ order: 1 });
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

  const fields = ["nameFr", "nameEn", "taglineFr", "taglineEn", "order", "priceMonthly"];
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
  await logAdminAction(req.user, "plan.update", {
    targetType: "Plan",
    targetId: plan.key,
    details: { nameFr: plan.nameFr, isEnabled: plan.isEnabled },
  });

  res.json(plan);
});

export { getPublicPlans, getAdminPlans, updatePlan };
