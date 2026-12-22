import fs from "fs";
import path from "path";
import asyncHandler from "../middleware/asyncHandler.js";
import Review, { PAYMENT_STATUSES, REVIEW_CRITERIA } from "../models/ReviewModel.js";
import Venue from "../models/VenueModel.js";
import { notify } from "../services/notificationService.js";
import logAdminAction from "../services/adminLogService.js";
import {
  areReviewsEnabled,
  findVerifiedApplication,
  recomputeVenueStats,
  criteriaAverages,
} from "../services/reviewService.js";

const PAGE_SIZE = 10;

// Représentation publique : jamais de justificatif ni d'identifiants internes.
const publicReview = (review, { me } = {}) => ({
  _id: review._id,
  author: review.author
    ? { _id: review.author._id, name: review.author.name, avatar: review.author.avatar }
    : null,
  isMine: me ? String(review.author?._id || review.author) === String(me) : false,
  gigDate: review.gigDate,
  rating: review.rating,
  criteria: review.criteria,
  comment: review.comment,
  payment: {
    status: review.payment?.status || "not_specified",
    agreedDelayDays: review.payment?.agreedDelayDays,
    paidAt: review.payment?.paidAt,
  },
  hasProof: Boolean(review.proofFile), // signale « justificatif fourni », sans le fichier
  verified: review.verified,
  venueReply: review.venueReply?.text
    ? { text: review.venueReply.text, updatedAt: review.venueReply.updatedAt }
    : null,
  edited: (review.editHistory || []).length > 0,
  createdAt: review.createdAt,
  updatedAt: review.updatedAt,
});

const applyBody = (review, body) => {
  if (body.rating !== undefined) review.rating = Number(body.rating);
  if (body.comment !== undefined) review.comment = String(body.comment);
  if (body.gigDate !== undefined) {
    const d = new Date(body.gigDate);
    if (Number.isNaN(d.getTime()) || d > new Date()) {
      const err = new Error("Date de prestation invalide (passée uniquement)");
      err.statusCode = 400;
      throw err;
    }
    review.gigDate = d;
  }
  // Critères détaillés optionnels (1-5), tout le reste est ignoré.
  if (body.criteria && typeof body.criteria === "object") {
    REVIEW_CRITERIA.forEach((c) => {
      const v = body.criteria[c];
      if (v === undefined || v === null || v === "") return;
      const n = Number(v);
      if (n >= 1 && n <= 5) review.criteria[c] = n;
      else review.criteria[c] = undefined;
    });
  }
  if (body.payment && typeof body.payment === "object") {
    if (PAYMENT_STATUSES.includes(body.payment.status)) {
      review.payment.status = body.payment.status;
    }
    if (body.payment.agreedDelayDays !== undefined) {
      const n = Number(body.payment.agreedDelayDays);
      review.payment.agreedDelayDays = n >= 0 && n <= 365 ? n : undefined;
    }
    if (body.payment.paidAt !== undefined) {
      const d = new Date(body.payment.paidAt);
      review.payment.paidAt = Number.isNaN(d.getTime()) ? undefined : d;
    }
  }
};

// Le corps arrive en multipart (justificatif optionnel) : les objets JSON sont
// sérialisés dans des champs texte.
const parseMultipartBody = (req) => {
  const body = { ...req.body };
  ["criteria", "payment"].forEach((k) => {
    if (typeof body[k] === "string") {
      try {
        body[k] = JSON.parse(body[k]);
      } catch {
        delete body[k];
      }
    }
  });
  return body;
};

// @desc    Avis publiés d'un établissement (+ agrégats, + mon avis éventuel)
// @route   GET /api/reviews/venue/:venueId?page=
// @access  Public (optionalAuth : marque mon avis et le droit de réponse)
const getVenueReviews = asyncHandler(async (req, res) => {
  if (!(await areReviewsEnabled())) {
    return res.json({ enabled: false, reviews: [], page: 1, pages: 1, total: 0 });
  }
  const venue = await Venue.findOne({ _id: req.params.venueId, isPublished: true });
  if (!venue) {
    res.status(404);
    throw new Error("Établissement introuvable");
  }

  const page = Math.max(1, Number(req.query.page) || 1);
  const filter = { venue: venue._id, status: "published" };
  const total = await Review.countDocuments(filter);
  const reviews = await Review.find(filter)
    .populate("author", "name avatar")
    .sort({ createdAt: -1 })
    .skip((page - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE);

  const me = req.user?._id;
  const canReply = Boolean(
    me && venue.claimedBy && String(venue.claimedBy) === String(me)
  );
  const alreadyReviewed = me
    ? Boolean(await Review.exists({ venue: venue._id, author: me }))
    : false;

  res.json({
    enabled: true,
    stats: venue.reviewStats || { count: 0, avg: null, paymentOkPct: null },
    criteria: await criteriaAverages(venue._id),
    reviews: reviews.map((r) => publicReview(r, { me })),
    canReply,
    alreadyReviewed,
    page,
    pages: Math.ceil(total / PAGE_SIZE) || 1,
    total,
  });
});

// @desc    Déposer un avis (un seul par DJ et par établissement)
// @route   POST /api/reviews/venue/:venueId  (multipart, champ fichier `proof`)
// @access  Privé (rate-limité)
const createReview = asyncHandler(async (req, res) => {
  if (!(await areReviewsEnabled())) {
    res.status(503);
    throw new Error("Les avis sont temporairement désactivés");
  }
  const venue = await Venue.findOne({ _id: req.params.venueId, isPublished: true });
  if (!venue) {
    res.status(404);
    throw new Error("Établissement introuvable");
  }
  // Pas d'auto-avis : le pro qui contrôle la fiche ne peut pas la noter.
  if (venue.claimedBy && String(venue.claimedBy) === String(req.user._id)) {
    res.status(403);
    throw new Error("Vous ne pouvez pas déposer d'avis sur votre propre établissement");
  }
  if (await Review.exists({ venue: venue._id, author: req.user._id })) {
    res.status(409);
    throw new Error(
      "Vous avez déjà un avis sur cet établissement — vous pouvez le modifier"
    );
  }

  const review = new Review({
    venue: venue._id,
    author: req.user._id,
    criteria: {},
    payment: {},
  });
  applyBody(review, parseMultipartBody(req));
  if (req.file) review.proofFile = req.file.path;

  const application = await findVerifiedApplication(req.user._id, venue._id);
  if (application) {
    review.verified = true;
    review.application = application._id;
  }

  await review.save();
  await recomputeVenueStats(venue._id);

  // Le pro revendicataire est prévenu (droit de réponse).
  if (venue.claimedBy) {
    await notify(venue.claimedBy, {
      type: "review",
      title: `Nouvel avis sur ${venue.name}`,
      link: `/map?venue=${venue._id}`,
    });
  }

  res.status(201).json(publicReview(review, { me: req.user._id }));
});

// @desc    Modifier son avis (instantané conservé dans l'historique)
// @route   PUT /api/reviews/:id
// @access  Privé (auteur)
const updateReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review || String(review.author) !== String(req.user._id)) {
    res.status(404);
    throw new Error("Avis introuvable");
  }
  if (review.status === "removed") {
    res.status(403);
    throw new Error("Cet avis a été retiré par la modération");
  }

  review.editHistory.push({
    editedAt: new Date(),
    rating: review.rating,
    comment: review.comment,
    paymentStatus: review.payment?.status,
  });
  if (review.editHistory.length > 10) review.editHistory.shift();

  applyBody(review, req.body);
  await review.save();
  await recomputeVenueStats(review.venue);
  res.json(publicReview(review, { me: req.user._id }));
});

// @desc    Supprimer son avis (et son justificatif)
// @route   DELETE /api/reviews/:id
// @access  Privé (auteur)
const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review || String(review.author) !== String(req.user._id)) {
    res.status(404);
    throw new Error("Avis introuvable");
  }
  if (review.proofFile) fs.rmSync(path.resolve(review.proofFile), { force: true });
  const venueId = review.venue;
  await review.deleteOne();
  await recomputeVenueStats(venueId);
  res.json({ message: "Avis supprimé" });
});

// @desc    Répondre à un avis (droit de réponse de l'établissement)
// @route   PUT /api/reviews/:id/reply
// @access  Privé (pro revendicataire de la fiche)
const replyToReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id).populate("venue", "claimedBy name");
  if (!review || review.status !== "published") {
    res.status(404);
    throw new Error("Avis introuvable");
  }
  const claimedBy = review.venue?.claimedBy;
  if (!claimedBy || String(claimedBy) !== String(req.user._id)) {
    res.status(403);
    throw new Error("Seul le compte professionnel de l'établissement peut répondre");
  }
  const text = String(req.body.text || "").trim();
  if (text.length < 10 || text.length > 2000) {
    res.status(400);
    throw new Error("Réponse de 10 à 2000 caractères");
  }
  review.venueReply = { text, author: req.user._id, updatedAt: new Date() };
  await review.save();

  await notify(review.author, {
    type: "review",
    title: `${review.venue.name} a répondu à votre avis`,
    link: `/map?venue=${review.venue._id}`,
  });

  res.json(publicReview(review, { me: req.user._id }));
});

// ============================== ADMIN / MODÉRATION ==============================

// @desc    Liste admin des avis (filtres statut / établissement)
// @route   GET /api/admin/reviews?page=&status=&search=
// @access  Admin
const getAdminReviews = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const filter = {};
  if (["published", "removed"].includes(req.query.status)) {
    filter.status = req.query.status;
  }
  if (req.query.search) {
    const rx = new RegExp(
      String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );
    const venueIds = await Venue.find({ name: rx }).distinct("_id");
    filter.venue = { $in: venueIds };
  }
  const total = await Review.countDocuments(filter);
  const reviews = await Review.find(filter)
    .populate("author", "name email")
    .populate("venue", "name city country")
    .sort({ createdAt: -1 })
    .skip((page - 1) * 20)
    .limit(20);
  res.json({ reviews, page, pages: Math.ceil(total / 20) || 1, total });
});

// @desc    Retirer / rétablir un avis (motivé, journalisé)
// @route   PUT /api/admin/reviews/:id
// @access  Admin
const moderateReview = asyncHandler(async (req, res) => {
  const { action, reason } = req.body; // "remove" | "restore"
  if (!["remove", "restore"].includes(action)) {
    res.status(400);
    throw new Error("Action invalide");
  }
  const review = await Review.findById(req.params.id).populate("venue", "name");
  if (!review) {
    res.status(404);
    throw new Error("Avis introuvable");
  }
  if (action === "remove") {
    review.status = "removed";
    review.removedReason = String(reason || "").slice(0, 500);
    review.removedBy = req.user._id;
  } else {
    review.status = "published";
    review.removedReason = undefined;
    review.removedBy = undefined;
  }
  await review.save();
  await recomputeVenueStats(review.venue._id);
  await logAdminAction(req.user, `review.${action}`, {
    targetType: "Review",
    targetId: review._id,
    details: { venue: review.venue?.name, reason: review.removedReason },
  });
  res.json({ message: "Avis mis à jour", review });
});

export {
  getVenueReviews,
  createReview,
  updateReview,
  deleteReview,
  replyToReview,
  getAdminReviews,
  moderateReview,
};
