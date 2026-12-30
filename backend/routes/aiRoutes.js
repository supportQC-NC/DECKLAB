import express from "express";
import {
  setBuilder,
  mixReport,
  coach,
  improveBio,
  mashupFinder,
  trainingProgram,
} from "../controllers/aiController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Gate DJ Pro (même logique que Promo Studio, message dédié) — DEC-084.
const requireDjPro = (req, res, next) => {
  const user = req.user;
  const ok =
    ["admin", "superadmin"].includes(user.role) ||
    (user.subscription?.status === "active" && user.subscription?.plan === "dj_pro");
  if (ok) return next();
  res.status(403);
  throw new Error("Le Mashup Finder est réservé à l'offre DJ Pro.");
};

router.use(protect);

// Depuis DEC-037, le plafond journalier est remplacé par les crédits IA
// (débit dans le contrôleur, remboursement en cas d'échec technique).
router.post("/set-builder", setBuilder);
router.post("/mix-report", mixReport);
router.post("/coach", coach);
router.post("/bio", improveBio);
// Mashup Finder (§4.5, DEC-084) : réservé DJ Pro/admin (même gate que Promo).
router.post("/mashup", requireDjPro, mashupFinder);
// Programme d'entraînement (§4.1, DEC-087) : crédits IA, tous plans.
router.post("/training", trainingProgram);

export default router;
