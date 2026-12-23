import express from "express";
import { rateLimit } from "express-rate-limit";
import {
  requestFriend,
  respondFriend,
  removeFriend,
  getFriends,
  friendStatus,
  createPost,
  uploadImage,
  getFeed,
  toggleLike,
  votePoll,
  deletePost,
  addComment,
  deleteComment,
  getSuggestions,
} from "../controllers/communityController.js";
import { protect } from "../middleware/authMiddleware.js";
import { uploadPostImage } from "../middleware/uploadMiddleware.js";

// Réseau social DJ (IDEA-030) — tout est réservé aux connectés.
const router = express.Router();

// Anti-abus : 60 actions / 15 min par IP sur les écritures communautaires.
const communityLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Doucement ! Réessayez dans quelques minutes." },
});

router.use(protect);

router.get("/friends", getFriends);
router.get("/friends/status/:userId", friendStatus);
router.post("/friends/:userId", communityLimiter, requestFriend);
router.put("/friends/:id", respondFriend);
router.delete("/friends/:id", removeFriend);

router.get("/feed", getFeed);
router.get("/suggestions", getSuggestions);
router.post("/upload", communityLimiter, uploadPostImage.single("image"), uploadImage);
router.post("/posts", communityLimiter, createPost);
router.post("/posts/:id/like", communityLimiter, toggleLike);
router.post("/posts/:id/poll", communityLimiter, votePoll);
router.post("/posts/:id/comments", communityLimiter, addComment);
router.delete("/posts/:id/comments/:commentId", deleteComment);
router.delete("/posts/:id", deletePost);

export default router;
