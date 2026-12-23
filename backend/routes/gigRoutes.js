import express from "express";
import {
  getGigs,
  getGig,
  applyToGig,
  getMyApplications,
  withdrawApplication,
  createGig,
  getGigMatches,
  getMyGigs,
  updateGig,
  getGigApplications,
  handleApplication,
} from "../controllers/bookingController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// ===== DJ (connecté) — routes spécifiques AVANT /:id =====
router.get("/applications/mine", protect, getMyApplications);
router.put("/applications/:id/withdraw", protect, withdrawApplication);
router.put(
  "/applications/:id",
  protect,
  authorize("pro", "admin", "superadmin"),
  handleApplication
);

// ===== Pro =====
router.get(
  "/venue/mine",
  protect,
  authorize("pro", "admin", "superadmin"),
  getMyGigs
);
router.post("/", protect, authorize("pro", "admin", "superadmin"), createGig);
router.put("/:id", protect, authorize("pro", "admin", "superadmin"), updateGig);
router.get(
  "/:id/applications",
  protect,
  authorize("pro", "admin", "superadmin"),
  getGigApplications
);
// Matching (DEC-046) : DJs suggérés pour une offre.
router.get(
  "/:id/matches",
  protect,
  authorize("pro", "admin", "superadmin"),
  getGigMatches
);

// ===== Public / DJ =====
router.get("/", getGigs);
router.post("/:id/apply", protect, applyToGig);
router.get("/:id", getGig);

export default router;
