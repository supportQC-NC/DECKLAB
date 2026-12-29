// controllers/resourceController.js — module Ressources (DEC-078).
// Bibliothèque de liens réservée aux abonnés : les admins publient, les
// abonnés proposent, un admin valide avant mise en ligne. Ne pas confondre
// avec discoveryController (annuaire Music Discovery, gratuit).
import asyncHandler from "../middleware/asyncHandler.js";
import ResourceLink from "../models/ResourceLinkModel.js";
import ResourceTag from "../models/ResourceTagModel.js";
import ResourceCollection from "../models/ResourceCollectionModel.js";
import User from "../models/UserModel.js";
import { notify, notifyMany } from "../services/notificationService.js";
import { runLinkCheck } from "../services/linkCheckService.js";
import logAdminAction from "../services/adminLogService.js";

const STAFF_ROLES = ["moderateur", "admin", "superadmin"];
const MAX_PENDING_PER_USER = 5;
const PAGE_SIZE = 24;

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Accès réservé aux comptes payants (décision propriétaire : tout abonnement
// actif — academy, dj_plus, dj_pro) et au staff.
export const hasPaidAccess = (user) =>
  Boolean(
    user &&
      (STAFF_ROLES.includes(user.role) ||
        (user.subscription?.status === "active" &&
          user.subscription?.plan &&
          user.subscription.plan !== "free"))
  );

export const requirePaid = (req, res, next) => {
  if (hasPaidAccess(req.user)) return next();
  res.status(403);
  throw new Error("Les Ressources sont réservées aux abonnés DeckLab.");
};

const PUBLIC_FIELDS = "title url description theme badges clicks createdAt";

// Sérialisation publique d'une ressource (favoris calculés pour l'appelant).
const toPublic = (row, userId) => {
  const { favoritedBy = [], brokenBy, lastCheck, ...rest } = row;
  return {
    ...rest,
    favoritesCount: rest.favoritesCount ?? favoritedBy.length,
    isFavorite: userId ? favoritedBy.some((id) => String(id) === String(userId)) : false,
  };
};

const TAG_FIELDS = "kind nameFr nameEn slug color order";

// ===== Abonnés =====

// GET /api/resources/meta — thèmes (avec compteur de ressources publiées)
// + badges, pour les filtres et le formulaire de proposition.
export const getResourceMeta = asyncHandler(async (req, res) => {
  const [tags, counts] = await Promise.all([
    ResourceTag.find().sort({ kind: 1, order: 1, nameFr: 1 }).lean(),
    ResourceLink.aggregate([
      { $match: { status: "approved" } },
      { $group: { _id: "$theme", n: { $sum: 1 } } },
    ]),
  ]);
  const countByTheme = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
  // ⭐ Ressource de la semaine (une seule, choisie par l'admin).
  const pick = await ResourceLink.findOne({ isPick: true, status: "approved" })
    .populate("theme badges", TAG_FIELDS)
    .select(`${PUBLIC_FIELDS} favoritedBy favoritesCount`)
    .lean();
  res.json({
    themes: tags
      .filter((tag) => tag.kind === "theme")
      .map((tag) => ({ ...tag, count: countByTheme[String(tag._id)] || 0 })),
    badges: tags.filter((tag) => tag.kind === "badge"),
    weeklyPick: pick ? toPublic(pick, req.user._id) : null,
  });
});

// GET /api/resources/collections — collections éditoriales publiées.
export const getResourceCollections = asyncHandler(async (req, res) => {
  const collections = await ResourceCollection.find({ isPublished: true })
    .sort({ order: 1, createdAt: -1 })
    .populate({
      path: "resources",
      match: { status: "approved" },
      select: `${PUBLIC_FIELDS} favoritedBy favoritesCount`,
      populate: { path: "theme badges", select: TAG_FIELDS },
    })
    .lean();
  res.json(
    collections.map((collection) => ({
      ...collection,
      resources: (collection.resources || []).map((row) => toPublic(row, req.user._id)),
    }))
  );
});

// GET /api/resources/teaser — passerelle blog → ressources (DEC-078/079).
// PUBLIC (optionalAuth) : les visiteurs voient les titres SANS les liens
// (incitation à s'abonner) ; les abonnés reçoivent les URLs cliquables.
export const getResourceTeaser = asyncHandler(async (req, res) => {
  const paid = hasPaidAccess(req.user);
  const [pick, popular] = await Promise.all([
    ResourceLink.findOne({ isPick: true, status: "approved" })
      .populate("theme", TAG_FIELDS)
      .select(PUBLIC_FIELDS)
      .lean(),
    ResourceLink.find({ status: "approved", isPick: { $ne: true } })
      .sort({ clicks: -1, favoritesCount: -1 })
      .limit(2)
      .populate("theme", TAG_FIELDS)
      .select(PUBLIC_FIELDS)
      .lean(),
  ]);
  const items = [pick, ...popular].filter(Boolean).slice(0, 3);
  res.json({
    unlocked: paid,
    items: items.map(({ url, description, ...rest }) => ({
      ...rest,
      // Le domaine reste visible (teaser honnête), l'URL cliquable est
      // réservée aux abonnés.
      domain: (() => {
        try {
          return new URL(url).hostname.replace(/^www\./, "");
        } catch {
          return "";
        }
      })(),
      url: paid ? url : undefined,
    })),
  });
});

// GET /api/resources/links — ressources publiées, filtrables.
export const getResourceLinks = asyncHandler(async (req, res) => {
  const { theme, badge, q, sort } = req.query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);

  const filter = { status: "approved" };
  // « Ma sélection » : uniquement mes favoris.
  if (req.query.favorite === "1") {
    filter.favoritedBy = req.user._id;
  }
  if (theme) {
    const themeTag = await ResourceTag.findOne({ kind: "theme", slug: String(theme) }).lean();
    if (!themeTag) return res.json({ resources: [], page: 1, pages: 0, total: 0 });
    filter.theme = themeTag._id;
  }
  if (badge) {
    const badgeTag = await ResourceTag.findOne({ kind: "badge", slug: String(badge) }).lean();
    if (!badgeTag) return res.json({ resources: [], page: 1, pages: 0, total: 0 });
    filter.badges = badgeTag._id;
  }
  if (q && String(q).trim()) {
    const rx = new RegExp(escapeRegex(String(q).trim().slice(0, 80)), "i");
    filter.$or = [{ title: rx }, { description: rx }, { url: rx }];
  }

  const sortSpec =
    sort === "popular"
      ? { clicks: -1, createdAt: -1 }
      : sort === "favorites"
        ? { favoritesCount: -1, clicks: -1 }
        : { createdAt: -1 };

  const total = await ResourceLink.countDocuments(filter);
  const rows = await ResourceLink.find(filter)
    .sort(sortSpec)
    .skip((page - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE)
    .populate("theme badges", TAG_FIELDS)
    .select(`${PUBLIC_FIELDS} favoritedBy favoritesCount`)
    .lean();

  const resources = rows.map((row) => toPublic(row, req.user._id));

  res.json({ resources, page, pages: Math.ceil(total / PAGE_SIZE), total });
});

// POST /api/resources/links/:id/favorite — toggle « Ma sélection ».
export const toggleFavorite = asyncHandler(async (req, res) => {
  const resource = await ResourceLink.findOne({ _id: req.params.id, status: "approved" }).select(
    "favoritedBy"
  );
  if (!resource) {
    res.status(404);
    throw new Error("Ressource introuvable");
  }
  const isFavorite = resource.favoritedBy.some((id) => String(id) === String(req.user._id));
  await ResourceLink.updateOne(
    { _id: resource._id },
    isFavorite
      ? { $pull: { favoritedBy: req.user._id }, $inc: { favoritesCount: -1 } }
      : { $addToSet: { favoritedBy: req.user._id }, $inc: { favoritesCount: 1 } }
  );
  res.json({ favorite: !isFavorite });
});

// POST /api/resources/links/:id/broken — signaler un lien mort (dédupliqué).
export const reportBroken = asyncHandler(async (req, res) => {
  await ResourceLink.updateOne(
    { _id: req.params.id, status: "approved" },
    { $addToSet: { brokenBy: req.user._id } }
  );
  res.json({ message: "Merci du signalement — un admin vérifiera ce lien." });
});

// POST /api/resources/links/:id/click — compteur de visites.
export const clickResource = asyncHandler(async (req, res) => {
  await ResourceLink.updateOne(
    { _id: req.params.id, status: "approved" },
    { $inc: { clicks: 1 } }
  );
  res.status(204).end();
});

// POST /api/resources/propose — proposition d'un abonné (pending).
export const proposeResource = asyncHandler(async (req, res) => {
  const { title, url, description, theme, badges } = req.body;

  const pendingCount = await ResourceLink.countDocuments({
    proposedBy: req.user._id,
    status: "pending",
  });
  if (pendingCount >= MAX_PENDING_PER_USER) {
    res.status(429);
    throw new Error(
      `Vous avez déjà ${MAX_PENDING_PER_USER} propositions en attente — patientez le temps de leur validation.`
    );
  }

  const themeTag = await ResourceTag.findOne({ _id: theme, kind: "theme" }).lean();
  if (!themeTag) {
    res.status(400);
    throw new Error("Thème invalide");
  }
  const badgeIds = Array.isArray(badges)
    ? (await ResourceTag.find({ _id: { $in: badges.slice(0, 5) }, kind: "badge" }).lean()).map(
        (tag) => tag._id
      )
    : [];

  const duplicate = await ResourceLink.findOne({ url: String(url).trim(), status: "approved" }).lean();
  if (duplicate) {
    res.status(409);
    throw new Error("Cette ressource est déjà publiée.");
  }

  const resource = await ResourceLink.create({
    title: String(title || "").trim(),
    url: String(url || "").trim(),
    description: String(description || "").trim(),
    theme: themeTag._id,
    badges: badgeIds,
    status: "pending",
    proposedBy: req.user._id,
  });

  // Prévenir les admins — jamais bloquant.
  User.find({ role: { $in: ["admin", "superadmin"] }, isActive: true })
    .select("_id")
    .lean()
    .then((admins) =>
      notifyMany(admins.map((admin) => admin._id), {
        type: "resource_proposal",
        title: `Nouvelle ressource proposée : « ${resource.title} »`,
        link: "/admin/resources",
      })
    )
    .catch(() => {});

  res.status(201).json({ message: "Proposition envoyée — un admin la validera bientôt. Merci !" });
});

// GET /api/resources/mine — mes propositions et leur statut.
export const getMyProposals = asyncHandler(async (req, res) => {
  const proposals = await ResourceLink.find({ proposedBy: req.user._id })
    .sort({ createdAt: -1 })
    .limit(50)
    .populate("theme", TAG_FIELDS)
    .select("title url status rejectReason theme createdAt")
    .lean();
  res.json(proposals);
});

// ===== Admin =====

// GET /api/resources/admin — tout, avec compteurs par statut.
export const getAdminResources = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (status && ["pending", "approved", "rejected"].includes(String(status))) {
    filter.status = status;
  }
  const [rows, counts] = await Promise.all([
    ResourceLink.find(filter)
      .sort({ status: 1, createdAt: -1 })
      .limit(500)
      .populate("theme badges", TAG_FIELDS)
      .populate("proposedBy moderatedBy", "name email")
      .lean(),
    ResourceLink.aggregate([{ $group: { _id: "$status", n: { $sum: 1 } } }]),
  ]);
  const byStatus = Object.fromEntries(counts.map((c) => [c._id, c.n]));
  const resources = rows.map(({ favoritedBy = [], brokenBy = [], ...rest }) => ({
    ...rest,
    favoritesCount: favoritedBy.length,
    brokenCount: brokenBy.length, // signalements « lien mort » en attente
  }));
  res.json({ resources, counts: byStatus });
});

const applyResourceBody = async (resource, body) => {
  if (body.title !== undefined) resource.title = String(body.title).trim();
  if (body.url !== undefined) {
    const nextUrl = String(body.url).trim();
    // URL corrigée par l'admin → les signalements « lien mort » repartent à zéro.
    if (nextUrl !== resource.url) resource.brokenBy = [];
    resource.url = nextUrl;
  }
  if (body.description !== undefined) resource.description = String(body.description).trim();
  if (body.theme !== undefined) {
    const themeTag = await ResourceTag.findOne({ _id: body.theme, kind: "theme" }).lean();
    if (!themeTag) throw Object.assign(new Error("Thème invalide"), { statusCode: 400 });
    resource.theme = themeTag._id;
  }
  if (body.badges !== undefined) {
    const list = Array.isArray(body.badges) ? body.badges.slice(0, 5) : [];
    const tags = await ResourceTag.find({ _id: { $in: list }, kind: "badge" }).lean();
    resource.badges = tags.map((tag) => tag._id);
  }
};

// POST /api/resources/admin — création directe (publiée).
export const createAdminResource = asyncHandler(async (req, res) => {
  const resource = new ResourceLink({
    status: "approved",
    proposedBy: req.user._id,
    moderatedBy: req.user._id,
    moderatedAt: new Date(),
  });
  await applyResourceBody(resource, req.body);
  await resource.save();
  await logAdminAction(req.user, "resource_create", {
    targetType: "ResourceLink",
    targetId: resource._id,
    details: resource.title,
  });
  res.status(201).json(resource);
});

// PUT /api/resources/admin/:id — édition.
export const updateAdminResource = asyncHandler(async (req, res) => {
  const resource = await ResourceLink.findById(req.params.id);
  if (!resource) {
    res.status(404);
    throw new Error("Ressource introuvable");
  }
  await applyResourceBody(resource, req.body);
  await resource.save();
  await logAdminAction(req.user, "resource_update", {
    targetType: "ResourceLink",
    targetId: resource._id,
    details: resource.title,
  });
  res.json(resource);
});

// DELETE /api/resources/admin/:id
export const deleteAdminResource = asyncHandler(async (req, res) => {
  const resource = await ResourceLink.findById(req.params.id);
  if (!resource) {
    res.status(404);
    throw new Error("Ressource introuvable");
  }
  await resource.deleteOne();
  await logAdminAction(req.user, "resource_delete", {
    targetType: "ResourceLink",
    targetId: req.params.id,
    details: resource.title,
  });
  res.json({ message: "Ressource supprimée" });
});

// PUT /api/resources/admin/:id/moderate — valider ou refuser une proposition.
export const moderateResource = asyncHandler(async (req, res) => {
  const { action, reason } = req.body;
  if (!["approve", "reject"].includes(action)) {
    res.status(400);
    throw new Error("Action invalide (approve ou reject)");
  }
  const resource = await ResourceLink.findById(req.params.id);
  if (!resource) {
    res.status(404);
    throw new Error("Ressource introuvable");
  }

  resource.status = action === "approve" ? "approved" : "rejected";
  resource.rejectReason = action === "reject" ? String(reason || "").trim() : "";
  resource.moderatedBy = req.user._id;
  resource.moderatedAt = new Date();
  await resource.save();

  await logAdminAction(req.user, `resource_${action}`, {
    targetType: "ResourceLink",
    targetId: resource._id,
    details: resource.title,
  });

  // Prévenir l'auteur de la proposition (sauf s'il est l'admin lui-même).
  if (String(resource.proposedBy) !== String(req.user._id)) {
    await notify(resource.proposedBy, {
      type: "resource_moderated",
      title:
        action === "approve"
          ? `Votre ressource « ${resource.title} » est publiée 🎉`
          : `Votre ressource « ${resource.title} » n'a pas été retenue`,
      link: "/resources",
    });
  }

  res.json(resource);
});

// PUT /api/resources/admin/:id/pick — ⭐ ressource de la semaine (unique).
export const togglePick = asyncHandler(async (req, res) => {
  const resource = await ResourceLink.findById(req.params.id);
  if (!resource) {
    res.status(404);
    throw new Error("Ressource introuvable");
  }
  const next = !resource.isPick;
  if (next) {
    await ResourceLink.updateMany({ isPick: true }, { $set: { isPick: false } });
  }
  resource.isPick = next;
  await resource.save();
  await logAdminAction(req.user, next ? "resource_pick" : "resource_unpick", {
    targetType: "ResourceLink",
    targetId: resource._id,
    details: resource.title,
  });
  res.json({ isPick: next });
});

// POST /api/resources/admin/check-links — vérification manuelle des liens.
export const triggerLinkCheck = asyncHandler(async (req, res) => {
  await logAdminAction(req.user, "resource_linkcheck", { targetType: "ResourceLink" });
  runLinkCheck(); // asynchrone — le résultat se lit dans la table (lastCheck)
  res.json({ message: "Vérification lancée — les résultats apparaîtront dans la liste." });
});

// ===== Admin — collections éditoriales =====

// GET /api/resources/admin/collections
export const getAdminCollections = asyncHandler(async (req, res) => {
  const collections = await ResourceCollection.find()
    .sort({ order: 1, createdAt: -1 })
    .populate("resources", "title url status")
    .lean();
  res.json(collections);
});

const applyCollectionBody = async (collection, body) => {
  for (const field of ["nameFr", "nameEn", "descFr", "descEn"]) {
    if (body[field] !== undefined) collection[field] = String(body[field]).trim();
  }
  if (body.slug !== undefined) collection.slug = String(body.slug).trim().toLowerCase();
  if (body.order !== undefined) collection.order = Number(body.order) || 0;
  if (body.isPublished !== undefined) collection.isPublished = Boolean(body.isPublished);
  if (body.resources !== undefined) {
    const ids = Array.isArray(body.resources) ? body.resources.slice(0, 30) : [];
    const found = await ResourceLink.find({ _id: { $in: ids } }).select("_id").lean();
    const valid = new Set(found.map((r) => String(r._id)));
    // L'ordre choisi par l'admin est conservé.
    collection.resources = ids.filter((id) => valid.has(String(id)));
  }
};

// POST /api/resources/admin/collections
export const createCollection = asyncHandler(async (req, res) => {
  const collection = new ResourceCollection();
  await applyCollectionBody(collection, req.body);
  await collection.save();
  await logAdminAction(req.user, "resource_collection_create", {
    targetType: "ResourceCollection",
    targetId: collection._id,
    details: collection.nameFr,
  });
  res.status(201).json(collection);
});

// PUT /api/resources/admin/collections/:id
export const updateCollection = asyncHandler(async (req, res) => {
  const collection = await ResourceCollection.findById(req.params.id);
  if (!collection) {
    res.status(404);
    throw new Error("Collection introuvable");
  }
  await applyCollectionBody(collection, req.body);
  await collection.save();
  await logAdminAction(req.user, "resource_collection_update", {
    targetType: "ResourceCollection",
    targetId: collection._id,
    details: collection.nameFr,
  });
  res.json(collection);
});

// DELETE /api/resources/admin/collections/:id
export const deleteCollection = asyncHandler(async (req, res) => {
  const collection = await ResourceCollection.findById(req.params.id);
  if (!collection) {
    res.status(404);
    throw new Error("Collection introuvable");
  }
  await collection.deleteOne();
  await logAdminAction(req.user, "resource_collection_delete", {
    targetType: "ResourceCollection",
    targetId: req.params.id,
    details: collection.nameFr,
  });
  res.json({ message: "Collection supprimée" });
});

// ===== Admin — thèmes et badges =====

// GET /api/resources/admin/tags
export const getAdminTags = asyncHandler(async (req, res) => {
  const tags = await ResourceTag.find().sort({ kind: 1, order: 1, nameFr: 1 }).lean();
  res.json(tags);
});

// POST /api/resources/admin/tags
export const createTag = asyncHandler(async (req, res) => {
  const { kind, nameFr, nameEn, slug, color, order } = req.body;
  const tag = await ResourceTag.create({
    kind,
    nameFr,
    nameEn,
    slug: String(slug || "").trim().toLowerCase(),
    color,
    order: Number(order) || 0,
  });
  await logAdminAction(req.user, "resource_tag_create", {
    targetType: "ResourceTag",
    targetId: tag._id,
    details: `${tag.kind}:${tag.slug}`,
  });
  res.status(201).json(tag);
});

// PUT /api/resources/admin/tags/:id
export const updateTag = asyncHandler(async (req, res) => {
  const tag = await ResourceTag.findById(req.params.id);
  if (!tag) {
    res.status(404);
    throw new Error("Thème ou badge introuvable");
  }
  const { nameFr, nameEn, slug, color, order } = req.body;
  if (nameFr !== undefined) tag.nameFr = nameFr;
  if (nameEn !== undefined) tag.nameEn = nameEn;
  if (slug !== undefined) tag.slug = String(slug).trim().toLowerCase();
  if (color !== undefined) tag.color = color;
  if (order !== undefined) tag.order = Number(order) || 0;
  await tag.save();
  await logAdminAction(req.user, "resource_tag_update", {
    targetType: "ResourceTag",
    targetId: tag._id,
    details: `${tag.kind}:${tag.slug}`,
  });
  res.json(tag);
});

// DELETE /api/resources/admin/tags/:id — un thème utilisé est protégé,
// un badge est retiré des ressources qui le portent.
export const deleteTag = asyncHandler(async (req, res) => {
  const tag = await ResourceTag.findById(req.params.id);
  if (!tag) {
    res.status(404);
    throw new Error("Thème ou badge introuvable");
  }
  if (tag.kind === "theme") {
    const used = await ResourceLink.countDocuments({ theme: tag._id });
    if (used > 0) {
      res.status(400);
      throw new Error(`Ce thème est utilisé par ${used} ressource(s) — déplacez-les d'abord.`);
    }
  } else {
    await ResourceLink.updateMany({ badges: tag._id }, { $pull: { badges: tag._id } });
  }
  await tag.deleteOne();
  await logAdminAction(req.user, "resource_tag_delete", {
    targetType: "ResourceTag",
    targetId: req.params.id,
    details: `${tag.kind}:${tag.slug}`,
  });
  res.json({ message: "Supprimé" });
});
