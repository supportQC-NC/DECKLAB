import express from "express";
import { setBuilder, mixReport, coach, improveBio } from "../controllers/aiController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

// Depuis DEC-037, le plafond journalier est remplacé par les crédits IA
// (débit dans le contrôleur, remboursement en cas d'échec technique).
router.post("/set-builder", setBuilder);
router.post("/mix-report", mixReport);
router.post("/coach", coach);
router.post("/bio", improveBio);

export default router;
