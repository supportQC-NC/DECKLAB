import express from "express";
import {
  checkout,
  webhook,
  getStatus,
  getMyPayments,
  getInvoice,
  getInvoicePdf,
  checkPromo,
  getTrialInfo,
  startTrial,
} from "../controllers/paymentController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Webhook MobuPay : public, authentifié par signature HMAC (DEC-027).
router.post("/webhook", webhook);

router.post("/checkout", protect, checkout);
router.get("/status/:reference", protect, getStatus);
router.get("/mine", protect, getMyPayments);
// Facturation, promo et essai (IDEA-023)
router.get("/invoice/:reference", protect, getInvoice);
router.get("/invoice/:reference/pdf", protect, getInvoicePdf);
router.post("/promo/check", protect, checkPromo);
router.get("/trial/info", getTrialInfo);
router.post("/trial", protect, startTrial);

export default router;
