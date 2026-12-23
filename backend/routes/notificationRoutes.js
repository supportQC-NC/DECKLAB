import express from "express";
import {
  getMyNotifications,
  markRead,
  markAllRead,
} from "../controllers/notificationController.js";
import { protect } from "../middleware/authMiddleware.js";
import { openSseStream } from "../services/realtimeService.js";

const router = express.Router();

router.use(protect);
// Flux temps réel des notifications (SSE — IDEA-021).
router.get("/stream", (req, res) => openSseStream(req, res, `user:${req.user._id}`));
router.get("/", getMyNotifications);
router.put("/read-all", markAllRead);
router.put("/:id/read", markRead);

export default router;
