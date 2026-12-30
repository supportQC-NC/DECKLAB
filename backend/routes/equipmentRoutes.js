// routes/equipmentRoutes.js — DJ Equipment (CLAUDE.md §4.7, DEC-084).
import express from "express";
import { rateLimit } from "express-rate-limit";
import {
  getEquipmentList,
  getEquipmentBySlug,
  getEquipmentReviews,
  upsertEquipmentReview,
  deleteEquipmentReview,
  getAdminEquipment,
  createEquipment,
  updateEquipment,
  deleteEquipment,
} from "../controllers/equipmentController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";
import optionalAuth from "../middleware/optionalAuth.js";

const router = express.Router();

// Anti-abus : 10 dépôts/mises à jour d'avis par 24 h et par utilisateur.
const reviewLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => String(req.user._id),
  message: { message: "Limite d'avis atteinte pour aujourd'hui. Réessayez demain." },
});

// Admin AVANT la route :slug (sinon "admin" serait interprété comme un slug).
router.use("/admin", protect, authorize("admin", "superadmin"));
router.get("/admin/list", getAdminEquipment);
router.post("/admin", createEquipment);
router.put("/admin/:id", updateEquipment);
router.delete("/admin/:id", deleteEquipment);

// Avis communautaires (DEC-086) — AVANT /:slug pour ne pas être avalés.
router.delete("/reviews/:id", protect, deleteEquipmentReview);
router.get("/:slug/reviews", optionalAuth, getEquipmentReviews);
router.post("/:slug/reviews", protect, reviewLimiter, upsertEquipmentReview);

// Lecture publique (catalogue SEO).
router.get("/", getEquipmentList);
router.get("/:slug", getEquipmentBySlug);

export default router;
