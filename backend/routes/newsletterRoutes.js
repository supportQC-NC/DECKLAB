import express from "express";
import { rateLimit } from "express-rate-limit";
import { subscribe, unsubscribe } from "../controllers/newsletterController.js";

const router = express.Router();

// Anti-abus : 5 inscriptions / heure / IP (même esprit que l'emailLimiter).
const newsletterLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Trop de demandes. Réessayez dans une heure." },
});

router.post("/", newsletterLimiter, subscribe);
router.get("/unsubscribe/:token", unsubscribe);

export default router;
