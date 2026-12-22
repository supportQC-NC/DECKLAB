import express from "express";
import {
  startConversation,
  getMyConversations,
  getMessages,
  sendMessage,
} from "../controllers/messageController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.post("/start", startConversation);
router.get("/", getMyConversations);
router.get("/:id", getMessages);
router.post("/:id", sendMessage);

export default router;
