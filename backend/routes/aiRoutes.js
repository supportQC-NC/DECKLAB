import express from "express";
import { rateLimit } from "express-rate-limit";
import { setBuilder } from "../controllers/aiController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

// Quota v1 : 10 générations / 24 h / utilisateur (DEC-023).
// Les quotas par offre (CLAUDE.md §9) remplaceront ce plafond.
const aiLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => String(req.user._id),
  message: {
    message:
      "Quota IA du jour atteint (10 générations). Revenez demain — les quotas par offre arrivent bientôt.",
  },
});

router.post("/set-builder", aiLimiter, setBuilder);

export default router;
