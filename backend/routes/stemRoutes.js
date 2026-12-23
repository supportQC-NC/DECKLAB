import express from "express";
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

// Depuis DEC-037, le quota journalier est remplacé par les crédits IA
// (débit au lancement, remboursement si le traitement échoue).
router
  .route("/")
  .get(listMyStemJobs)
  .post(uploadStemTrack.single("track"), createStemJob);

router.route("/:id").get(getStemJob).delete(deleteStemJob);
router.get("/:id/files/:stem", streamStemFile);

export default router;
