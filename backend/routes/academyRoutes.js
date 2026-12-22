import express from "express";
import {
  getCourses,
  getAcademyStats,
  getCourseBySlug,
  submitQuiz,
  getMyProgress,
  toggleLesson,
} from "../controllers/academyController.js";
import { protect } from "../middleware/authMiddleware.js";
import optionalAuth from "../middleware/optionalAuth.js";

const router = express.Router();

// Progression (connectés) — déclarée avant /:slug pour ne pas être avalée.
router.get("/progress/mine", protect, getMyProgress);
router.put("/progress/:courseId", protect, toggleLesson);

// QCM : correction serveur, seuil 70 % (DEC-025)
router.post("/:slug/quiz/:index", protect, submitQuiz);

// Catalogue public ; le cours applique le verrouillage école en ligne (DEC-025)
router.get("/", getCourses);
// Statistiques réelles du catalogue (DEC-035) — avant /:slug.
router.get("/stats/public", getAcademyStats);
router.get("/:slug", optionalAuth, getCourseBySlug);

export default router;
