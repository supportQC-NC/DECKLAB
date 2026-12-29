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
  getSavedSearches,
  saveSearch,
  deleteSearch,
  getMyCalendar,
  toggleUnavailable,
  exportCalendar,
  signGigReport,
} from "../controllers/bookingController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// ===== DJ (connecté) — routes spécifiques AVANT /:id =====
router.get("/applications/mine", protect, getMyApplications);
// Recherches sauvegardées avec alertes (IDEA-046)
router.route("/searches").get(protect, getSavedSearches).post(protect, saveSearch);
router.delete("/searches/:index", protect, deleteSearch);
// Agenda du DJ (IDEA-042)
router.get("/calendar/mine", protect, getMyCalendar);
router.put("/calendar/unavailable", protect, toggleUnavailable);
router.get("/calendar/export.ics", protect, exportCalendar);
router.put("/applications/:id/withdraw", protect, withdrawApplication);
// Fiche de soirée co-signée (IDEA-033) — DJ ou gestionnaire du lieu.
router.put("/applications/:id/report", protect, signGigReport);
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
