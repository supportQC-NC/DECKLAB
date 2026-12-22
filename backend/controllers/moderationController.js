import asyncHandler from "../middleware/asyncHandler.js";
import Report, { REPORT_TARGETS, REPORT_CATEGORIES } from "../models/ReportModel.js";
import Article from "../models/ArticleModel.js";
import Venue from "../models/VenueModel.js";
import User from "../models/UserModel.js";
import logAdminAction from "../services/adminLogService.js";

const TARGET_MODELS = { article: Article, venue: Venue, user: User };
const TARGET_LABELS = {
  article: (doc) => doc.title,
  venue: (doc) => `${doc.name} (${doc.city})`,
  user: (doc) => `${doc.name} <${doc.email}>`,
};

// @desc    Signaler un contenu
// @route   POST /api/reports
// @access  Connecté
const createReport = asyncHandler(async (req, res) => {
  const { targetType, targetId, category, message } = req.body;

  if (!REPORT_TARGETS.includes(targetType)) {
    res.status(400);
    throw new Error("Type de contenu invalide");
  }
  if (!REPORT_CATEGORIES.includes(category)) {
    res.status(400);
    throw new Error("Motif invalide");
  }

  const target = await TARGET_MODELS[targetType].findById(targetId);
  if (!target) {
    res.status(404);
    throw new Error("Contenu introuvable");
  }

  const existing = await Report.findOne({
    reporter: req.user._id,
    targetType,
    targetId,
    status: "pending",
  });
  if (existing) {
    res.status(400);
    throw new Error("Vous avez déjà signalé ce contenu — merci, il sera examiné.");
  }

  await Report.create({
    reporter: req.user._id,
    targetType,
    targetId,
    targetLabel: TARGET_LABELS[targetType](target),
    category,
    message,
  });

  res.status(201).json({
    message: "Signalement envoyé — merci, il sera examiné par la modération.",
  });
});

// @desc    File de modération (signalements)
// @route   GET /api/moderation/reports?status=
// @access  Modérateur / Admin
const getReports = asyncHandler(async (req, res) => {
  const filter = {};
  if (["pending", "processed", "dismissed"].includes(req.query.status)) {
    filter.status = req.query.status;
  }
  const reports = await Report.find(filter)
    .populate("reporter", "name email")
    .populate("handledBy", "name")
    .sort({ createdAt: -1 })
    .limit(100);
  res.json(reports);
});

// @desc    Traiter un signalement (traité / classé sans suite)
// @route   PUT /api/moderation/reports/:id
// @access  Modérateur / Admin
const handleReport = asyncHandler(async (req, res) => {
  const { decision } = req.body; // "processed" | "dismissed"
  if (!["processed", "dismissed"].includes(decision)) {
    res.status(400);
    throw new Error("Décision invalide");
  }
  const report = await Report.findById(req.params.id);
  if (!report) {
    res.status(404);
    throw new Error("Signalement introuvable");
  }
  if (report.status !== "pending") {
    res.status(400);
    throw new Error("Signalement déjà traité");
  }

  report.status = decision;
  report.handledBy = req.user._id;
  report.handledAt = new Date();
  await report.save();

  await logAdminAction(req.user, `report.${decision}`, {
    targetType: "Report",
    targetId: report._id,
    details: { target: `${report.targetType}:${report.targetLabel}` },
  });

  res.json({ message: "Signalement traité", report });
});

export { createReport, getReports, handleReport };
