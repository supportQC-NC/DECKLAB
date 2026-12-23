import express from "express";
import { rateLimit } from "express-rate-limit";
import {
  getListings,
  getListing,
  getMyListings,
  createListing,
  updateListing,
  deleteListing,
  uploadListingPhoto,
} from "../controllers/marketController.js";
import { protect } from "../middleware/authMiddleware.js";
import { uploadListingImage } from "../middleware/uploadMiddleware.js";

// Marketplace matériel d'occasion (IDEA-045).
const router = express.Router();

const marketLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Doucement ! Réessayez dans quelques minutes." },
});

router.get("/", getListings);
router.get("/mine/list", protect, getMyListings);
router.post("/upload", protect, marketLimiter, uploadListingImage.single("image"), uploadListingPhoto);
router.post("/", protect, marketLimiter, createListing);
router.get("/:id", getListing);
router.put("/:id", protect, updateListing);
router.delete("/:id", protect, deleteListing);

export default router;
