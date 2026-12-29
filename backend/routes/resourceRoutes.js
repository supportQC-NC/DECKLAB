// routes/resourceRoutes.js — module Ressources (DEC-078), /api/resources.
// Tout le module est derrière protect + requirePaid (abonnés uniquement) ;
// la gestion (CRUD, modération, thèmes/badges) est réservée aux admins.
import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import optionalAuth from "../middleware/optionalAuth.js";
import {
  requirePaid,
  getResourceMeta,
  getResourceLinks,
  getResourceCollections,
  getResourceTeaser,
  clickResource,
  toggleFavorite,
  reportBroken,
  proposeResource,
  getMyProposals,
  getAdminResources,
  createAdminResource,
  updateAdminResource,
  deleteAdminResource,
  moderateResource,
  togglePick,
  triggerLinkCheck,
  getAdminCollections,
  createCollection,
  updateCollection,
  deleteCollection,
  getAdminTags,
  createTag,
  updateTag,
  deleteTag,
} from "../controllers/resourceController.js";

const router = express.Router();

// ===== Public (teaser blog → ressources : titres sans liens pour les
// visiteurs, liens cliquables pour les abonnés) =====
router.get("/teaser", optionalAuth, getResourceTeaser);

router.use(protect);

// ===== Abonnés =====
router.get("/meta", requirePaid, getResourceMeta);
router.get("/links", requirePaid, getResourceLinks);
router.get("/collections", requirePaid, getResourceCollections);
router.post("/links/:id/click", requirePaid, clickResource);
router.post("/links/:id/favorite", requirePaid, toggleFavorite);
router.post("/links/:id/broken", requirePaid, reportBroken);
router.post("/propose", requirePaid, proposeResource);
router.get("/mine", requirePaid, getMyProposals);

// ===== Admin ===== (routes spécifiques avant /admin/:id)
router.use("/admin", authorize("admin", "superadmin"));
router.route("/admin/tags").get(getAdminTags).post(createTag);
router.route("/admin/tags/:id").put(updateTag).delete(deleteTag);
router.route("/admin/collections").get(getAdminCollections).post(createCollection);
router.route("/admin/collections/:id").put(updateCollection).delete(deleteCollection);
router.post("/admin/check-links", triggerLinkCheck);
router.put("/admin/:id/moderate", moderateResource);
router.put("/admin/:id/pick", togglePick);
router.route("/admin").get(getAdminResources).post(createAdminResource);
router.route("/admin/:id").put(updateAdminResource).delete(deleteAdminResource);

export default router;
