import express from "express";
import {
  checkout,
  webhook,
  getStatus,
  getMyPayments,
} from "../controllers/paymentController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Webhook MobuPay : public, authentifié par signature HMAC (DEC-027).
router.post("/webhook", webhook);

router.post("/checkout", protect, checkout);
router.get("/status/:reference", protect, getStatus);
router.get("/mine", protect, getMyPayments);

export default router;
