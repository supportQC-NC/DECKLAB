import express from "express";
import { rateLimit } from "express-rate-limit";
import {
  getVenueReviews,
  createReview,
  updateReview,
  deleteReview,
  replyToReview,
} from "../controllers/reviewController.js";
import { protect } from "../middleware/authMiddleware.js";
import optionalAuth from "../middleware/optionalAuth.js";
import { uploadReviewProof } from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Anti-abus (§5.7) : 5 dépôts d'avis / 24 h / utilisateur.
const reviewLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => String(req.user._id),
  message: {
    message: "Limite d'avis atteinte pour aujourd'hui. Réessayez demain.",
  },
});

router.get("/venue/:venueId", optionalAuth, getVenueReviews);
router.post(
  "/venue/:venueId",
  protect,
  reviewLimiter,
  uploadReviewProof.single("proof"),
  createReview
);
router.put("/:id/reply", protect, replyToReview);
router.route("/:id").put(protect, updateReview).delete(protect, deleteReview);

export default router;
