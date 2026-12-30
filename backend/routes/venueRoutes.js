import express from "express";
import {
  getMapConfig,
  getPublicMapVenues,
  getPublicVenue,
  getVenueStats,
  publicGeocode,
  geocode,
  getMyVenues,
  getProOverview,
  addVenueManager,
  removeVenueManager,
  createVenue,
  updateVenue,
  searchVenues,
  claimVenue,
  getMyClaims,
  uploadVenuePhoto,
  suggestVenue,
} from "../controllers/venueController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { uploadVenueImage } from "../middleware/uploadMiddleware.js";

const router = express.Router();

// ===== Routes PUBLIQUES de la carte (DJ Map — DEC-020), avant toute garde =====
import { rateLimit } from "express-rate-limit";
const mapGeocodeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Trop de recherches. Réessayez dans quelques minutes." },
});

router.get("/public/config", getMapConfig);
router.get("/public/map", getPublicMapVenues);
router.post("/public/geocode", mapGeocodeLimiter, publicGeocode);
router.get("/public/:id", getPublicVenue);

// Proposition communautaire (IDEA-027) : tout utilisateur connecté, 3/jour.
router.post("/suggest", protect, suggestVenue);

// Espace pro (DEC-018) : comptes pro + admins.
router.use(protect, authorize("pro", "admin", "superadmin"));

router.post("/geocode", geocode);
router.get("/mine", getMyVenues);
router.get("/pro/overview", getProOverview); // dashboard pro (§7, DEC-087)
router.get("/search", searchVenues);
router.get("/claims/mine", getMyClaims);
router.post("/", createVenue);
router.get("/:id/stats", getVenueStats);
router.put("/:id", updateVenue);
router.post("/:id/claim", claimVenue);
router.post("/:id/managers", addVenueManager); // co-gestion (DEC-083)
router.delete("/:id/managers/:userId", removeVenueManager);
router.post("/upload", uploadVenueImage.single("image"), uploadVenuePhoto);

export default router;
