import express from "express";
import { getReports, handleReport } from "../controllers/moderationController.js";
import { getAdminClaims, handleClaim } from "../controllers/venueController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// Modération (DEC-019) : accessible au rôle moderateur, en plus des admins.
// Périmètre strict : signalements et revendications — rien d'autre.
router.use(protect, authorize("moderateur", "admin", "superadmin"));

router.get("/reports", getReports);
router.put("/reports/:id", handleReport);
router.get("/claims", getAdminClaims);
router.put("/claims/:id", handleClaim);

export default router;
