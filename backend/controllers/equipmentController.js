// controllers/equipmentController.js — base de données matériel DJ
// (CLAUDE.md §4.7, DEC-084). Lecture publique (SEO), CRUD admin.
import asyncHandler from "../middleware/asyncHandler.js";
import Equipment, { EQUIPMENT_CATEGORIES } from "../models/EquipmentModel.js";
import logAdminAction from "../services/adminLogService.js";

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const slugify = (text) =>
  String(text)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);

// @desc    Catalogue public (filtres catégorie/marque/recherche)
// @route   GET /api/equipment?category=&q=&brand=
// @access  Public
const getEquipmentList = asyncHandler(async (req, res) => {
  const filter = { published: true };
  if (EQUIPMENT_CATEGORIES.includes(req.query.category)) filter.category = req.query.category;
  if (req.query.brand) filter.brand = new RegExp(`^${escapeRegex(req.query.brand)}$`, "i");
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(String(req.query.q).slice(0, 60)), "i");
    filter.$or = [{ name: rx }, { brand: rx }];
  }
  const items = await Equipment.find(filter)
    .select("name slug brand category photo priceEur level")
    .sort({ brand: 1, name: 1 })
    .limit(200)
    .lean();
  // Marques distinctes pour le filtre frontend.
  const brands = await Equipment.distinct("brand", { published: true });
  res.json({ items, brands: brands.sort() });
});

// @desc    Fiche publique détaillée
// @route   GET /api/equipment/:slug
// @access  Public
const getEquipmentBySlug = asyncHandler(async (req, res) => {
  const item = await Equipment.findOne({
    slug: String(req.params.slug).toLowerCase(),
    published: true,
  }).lean();
  if (!item) {
    res.status(404);
    throw new Error("Matériel introuvable");
  }
  // Suggestions : même catégorie, autre fiche.
  const related = await Equipment.find({
    category: item.category,
    published: true,
    _id: { $ne: item._id },
  })
    .select("name slug brand photo")
    .limit(4)
    .lean();
  res.json({ ...item, related });
});

// ============================== AVIS (DEC-086) ==============================

// Recalcule les agrégats d'une fiche après tout dépôt/retrait d'avis.
const refreshRatingStats = async (equipmentId) => {
  const { default: EquipmentReview } = await import("../models/EquipmentReviewModel.js");
  const [agg] = await EquipmentReview.aggregate([
    { $match: { equipment: equipmentId, status: "published" } },
    { $group: { _id: null, count: { $sum: 1 }, avg: { $avg: "$rating" } } },
  ]);
  await Equipment.updateOne(
    { _id: equipmentId },
    {
      ratingStats: {
        count: agg?.count || 0,
        avg: agg ? Math.round(agg.avg * 10) / 10 : undefined,
      },
    }
  );
};

// @desc    Avis publiés d'une fiche (+ le mien si connecté)
// @route   GET /api/equipment/:slug/reviews
// @access  Public (optionalAuth)
const getEquipmentReviews = asyncHandler(async (req, res) => {
  const item = await Equipment.findOne({ slug: String(req.params.slug).toLowerCase() }).select("_id");
  if (!item) {
    res.status(404);
    throw new Error("Matériel introuvable");
  }
  const { default: EquipmentReview } = await import("../models/EquipmentReviewModel.js");
  const reviews = await EquipmentReview.find({ equipment: item._id, status: "published" })
    .populate("author", "name avatar profile.artistName")
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  const mine = req.user
    ? await EquipmentReview.findOne({ equipment: item._id, author: req.user._id }).lean()
    : null;
  res.json({ reviews, mine });
});

// @desc    Déposer ou mettre à jour MON avis sur une fiche
// @route   POST /api/equipment/:slug/reviews { rating, comment, owned }
// @access  Privé
const upsertEquipmentReview = asyncHandler(async (req, res) => {
  const item = await Equipment.findOne({
    slug: String(req.params.slug).toLowerCase(),
    published: true,
  }).select("_id");
  if (!item) {
    res.status(404);
    throw new Error("Matériel introuvable");
  }
  const rating = Number(req.body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    res.status(400);
    throw new Error("Note invalide (1 à 5)");
  }
  const { default: EquipmentReview } = await import("../models/EquipmentReviewModel.js");
  const review = await EquipmentReview.findOneAndUpdate(
    { equipment: item._id, author: req.user._id },
    {
      rating,
      comment: String(req.body.comment || "").trim().slice(0, 1000),
      owned: Boolean(req.body.owned),
      status: "published", // une mise à jour republie (le retrait admin reste journalisé)
    },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
  await refreshRatingStats(item._id);
  res.status(201).json(review);
});

// @desc    Supprimer un avis — l'auteur retire le sien ; un admin retire
//          n'importe lequel (retrait motivé, journalisé)
// @route   DELETE /api/equipment/reviews/:id { reason? }
// @access  Privé
const deleteEquipmentReview = asyncHandler(async (req, res) => {
  const { default: EquipmentReview } = await import("../models/EquipmentReviewModel.js");
  const review = await EquipmentReview.findById(req.params.id);
  if (!review) {
    res.status(404);
    throw new Error("Avis introuvable");
  }
  const isAuthor = String(review.author) === String(req.user._id);
  const admin = ["admin", "superadmin"].includes(req.user.role);
  if (!isAuthor && !admin) {
    res.status(403);
    throw new Error("Cet avis ne vous appartient pas");
  }
  if (isAuthor) {
    await review.deleteOne();
  } else {
    review.status = "removed";
    review.removedBy = req.user._id;
    review.removedReason = String(req.body.reason || "").trim().slice(0, 300);
    await review.save();
    await logAdminAction(req.user, "equipmentReview.remove", {
      targetType: "EquipmentReview",
      targetId: review._id,
      details: { reason: review.removedReason },
    });
  }
  await refreshRatingStats(review.equipment);
  res.json({ message: "Avis retiré" });
});

// ============================== ADMIN ==============================

// @desc    Liste admin (brouillons inclus)
// @route   GET /api/equipment/admin/list
// @access  Admin
const getAdminEquipment = asyncHandler(async (req, res) => {
  const items = await Equipment.find().sort({ updatedAt: -1 }).limit(300).lean();
  res.json(items);
});

const applyBody = (doc, body) => {
  ["name", "brand", "description", "photo", "officialUrl", "docUrl"].forEach((f) => {
    if (body[f] !== undefined) doc[f] = body[f];
  });
  if (EQUIPMENT_CATEGORIES.includes(body.category)) doc.category = body.category;
  if (["beginner", "intermediate", "pro"].includes(body.level)) doc.level = body.level;
  if (body.priceEur !== undefined) {
    doc.priceEur = body.priceEur === "" || body.priceEur === null ? undefined : Number(body.priceEur);
  }
  if (body.published !== undefined) doc.published = Boolean(body.published);
  if (Array.isArray(body.specs)) {
    doc.specs = body.specs
      .filter((s) => s && String(s.label || "").trim())
      .slice(0, 30)
      .map((s) => ({
        label: String(s.label).trim().slice(0, 80),
        value: String(s.value || "").trim().slice(0, 200),
      }));
  }
};

// @desc    Créer une fiche matériel
// @route   POST /api/equipment/admin
// @access  Admin
const createEquipment = asyncHandler(async (req, res) => {
  const doc = new Equipment({ createdBy: req.user._id });
  applyBody(doc, req.body);
  doc.slug = slugify(`${doc.brand} ${doc.name}`);
  if (await Equipment.exists({ slug: doc.slug })) {
    doc.slug = `${doc.slug}-${Date.now().toString(36)}`;
  }
  await doc.save();
  await logAdminAction(req.user, "equipment.create", {
    targetType: "Equipment",
    targetId: doc._id,
    details: { name: doc.name },
  });
  res.status(201).json(doc);
});

// @desc    Mettre à jour une fiche
// @route   PUT /api/equipment/admin/:id
// @access  Admin
const updateEquipment = asyncHandler(async (req, res) => {
  const doc = await Equipment.findById(req.params.id);
  if (!doc) {
    res.status(404);
    throw new Error("Fiche introuvable");
  }
  applyBody(doc, req.body);
  await doc.save();
  await logAdminAction(req.user, "equipment.update", {
    targetType: "Equipment",
    targetId: doc._id,
    details: { name: doc.name },
  });
  res.json(doc);
});

// @desc    Supprimer une fiche
// @route   DELETE /api/equipment/admin/:id
// @access  Admin
const deleteEquipment = asyncHandler(async (req, res) => {
  const doc = await Equipment.findById(req.params.id);
  if (!doc) {
    res.status(404);
    throw new Error("Fiche introuvable");
  }
  await doc.deleteOne();
  await logAdminAction(req.user, "equipment.delete", {
    targetType: "Equipment",
    targetId: doc._id,
    details: { name: doc.name },
  });
  res.json({ message: "Fiche supprimée" });
});

export {
  getEquipmentList,
  getEquipmentBySlug,
  getEquipmentReviews,
  upsertEquipmentReview,
  deleteEquipmentReview,
  getAdminEquipment,
  createEquipment,
  updateEquipment,
  deleteEquipment,
};
