import asyncHandler from "../middleware/asyncHandler.js";
import Resource, { RESOURCE_TYPES } from "../models/ResourceModel.js";
import Follow from "../models/FollowModel.js";
import logAdminAction from "../services/adminLogService.js";
import { notifyMany } from "../services/notificationService.js";

const PAGE_SIZE = 16;

// @desc    Annuaire public (filtres type/recherche)
// @route   GET /api/discovery?page=&type=&search=
// @access  Public (offre Free)
const getResources = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const filter = { status: "published" };
  if (RESOURCE_TYPES.includes(req.query.type)) filter.type = req.query.type;
  if (req.query.search) {
    const rx = new RegExp(
      String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );
    filter.$or = [{ title: rx }, { artist: rx }, { musicStyles: rx }];
  }

  const total = await Resource.countDocuments(filter);
  const resources = await Resource.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE);

  res.json({ resources, page, pages: Math.ceil(total / PAGE_SIZE) || 1, total });
});

// ===== Admin =====

const applyBody = (resource, body) => {
  ["title", "artist", "url", "description"].forEach((f) => {
    if (body[f] !== undefined) resource[f] = body[f];
  });
  if (RESOURCE_TYPES.includes(body.type)) resource.type = body.type;
  if (body.isFree !== undefined) resource.isFree = Boolean(body.isFree);
  if (["draft", "published"].includes(body.status)) resource.status = body.status;
  if (body.musicStyles !== undefined) {
    resource.musicStyles = Array.isArray(body.musicStyles)
      ? body.musicStyles
      : String(body.musicStyles).split(",").map((v) => v.trim()).filter(Boolean);
  }
};

// @desc    Liste admin
// @route   GET /api/admin/discovery
// @access  Admin
const getAdminResources = asyncHandler(async (req, res) => {
  const resources = await Resource.find().sort({ createdAt: -1 }).limit(300);
  res.json(resources);
});

// @desc    Créer une ressource
// @route   POST /api/admin/discovery
// @access  Admin
const createResource = asyncHandler(async (req, res) => {
  const resource = new Resource({ addedBy: req.user._id });
  applyBody(resource, req.body);
  await resource.save();
  await logAdminAction(req.user, "resource.create", {
    targetType: "Resource",
    targetId: resource._id,
    details: { title: resource.title, type: resource.type },
  });

  // Discovery v2 : notifier les abonnés de l'artiste (DEC-028).
  if (resource.status === "published" && resource.artist) {
    const followers = await Follow.find({ artist: resource.artist.toLowerCase() });
    await notifyMany(
      followers.map((f) => f.user),
      {
        type: "new_resource",
        title: `🎵 ${resource.artist} : ${resource.title}`,
        link: "/discovery",
      }
    );
  }

  res.status(201).json(resource);
});

// @desc    Mettre à jour une ressource
// @route   PUT /api/admin/discovery/:id
// @access  Admin
const updateResource = asyncHandler(async (req, res) => {
  const resource = await Resource.findById(req.params.id);
  if (!resource) {
    res.status(404);
    throw new Error("Ressource introuvable");
  }
  applyBody(resource, req.body);
  await resource.save();
  await logAdminAction(req.user, "resource.update", {
    targetType: "Resource",
    targetId: resource._id,
    details: { title: resource.title },
  });
  res.json(resource);
});

// @desc    Supprimer une ressource
// @route   DELETE /api/admin/discovery/:id
// @access  Admin
const deleteResource = asyncHandler(async (req, res) => {
  const resource = await Resource.findById(req.params.id);
  if (!resource) {
    res.status(404);
    throw new Error("Ressource introuvable");
  }
  await resource.deleteOne();
  await logAdminAction(req.user, "resource.delete", {
    targetType: "Resource",
    targetId: resource._id,
    details: { title: resource.title },
  });
  res.json({ message: "Ressource supprimée" });
});

// @desc    Suivre / ne plus suivre un artiste
// @route   POST /api/discovery/follow  { artist }
// @access  Privé
const toggleFollow = asyncHandler(async (req, res) => {
  const artist = String(req.body.artist || "").trim().toLowerCase();
  if (!artist) {
    res.status(400);
    throw new Error("Artiste requis");
  }
  const existing = await Follow.findOne({ user: req.user._id, artist });
  if (existing) {
    await existing.deleteOne();
    return res.json({ following: false, artist });
  }
  await Follow.create({ user: req.user._id, artist });
  res.status(201).json({ following: true, artist });
});

// @desc    Mes artistes suivis
// @route   GET /api/discovery/follows/mine
// @access  Privé
const getMyFollows = asyncHandler(async (req, res) => {
  const follows = await Follow.find({ user: req.user._id }).sort({ artist: 1 });
  res.json(follows.map((f) => f.artist));
});

export {
  toggleFollow,
  getMyFollows,
  getResources,
  getAdminResources,
  createResource,
  updateResource,
  deleteResource,
};
