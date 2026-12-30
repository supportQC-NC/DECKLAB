// routes/sponsorRoutes.js — campagnes sponsorisées (CLAUDE.md §8, DEC-083).
import express from "express";
import {
  getSponsorConfig,
  checkoutSponsor,
  getMyCampaigns,
  getAdminCampaigns,
  cancelCampaign,
  getPublicNewsSponsors,
} from "../controllers/sponsorController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// Encarts « Sponsorisé » du blog — public, AVANT la garde pro.
router.get("/public/news", getPublicNewsSponsors);

router.use(protect, authorize("pro", "admin", "superadmin"));
router.get("/config", getSponsorConfig);
router.post("/checkout", checkoutSponsor);
router.get("/mine", getMyCampaigns);

router.get("/admin", authorize("admin", "superadmin"), getAdminCampaigns);
router.put("/admin/:id/cancel", authorize("admin", "superadmin"), cancelCampaign);

export default router;
