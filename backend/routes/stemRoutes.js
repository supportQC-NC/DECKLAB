import express from "express";
import { rateLimit } from "express-rate-limit";
import {
  createStemJob,
  listMyStemJobs,
  getStemJob,
  streamStemFile,
  deleteStemJob,
} from "../controllers/stemController.js";
import { protect } from "../middleware/authMiddleware.js";
import { uploadStemTrack } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.use(protect);

// Quota v1 : 3 séparations / 24 h / utilisateur (DEC-031). Les quotas par
// offre (CLAUDE.md §9) remplaceront ce plafond.
const stemLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000,
  limit: 3,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => String(req.user._id),
  message: {
    message:
      "Quota du jour atteint (3 séparations). Revenez demain — les quotas par offre arrivent bientôt.",
  },
});

router
  .route("/")
  .get(listMyStemJobs)
  .post(stemLimiter, uploadStemTrack.single("track"), createStemJob);

router.route("/:id").get(getStemJob).delete(deleteStemJob);
router.get("/:id/files/:stem", streamStemFile);

export default router;
