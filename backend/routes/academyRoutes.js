import express from "express";
import {
  getCourses,
  getAcademyStats,
  getCourseBySlug,
  submitQuiz,
  getMyProgress,
  toggleLesson,
  streamLessonVideo,
  saveVideoPosition,
  saveLessonNote,
  getCertificate,
  verifyCertificate,
  getPaths,
  getWeeklyChallenge,
  completeWeeklyChallenge,
} from "../controllers/academyController.js";
import { protect } from "../middleware/authMiddleware.js";
import optionalAuth from "../middleware/optionalAuth.js";

const router = express.Router();

// Progression (connectés) — déclarée avant /:slug pour ne pas être avalée.
router.get("/progress/mine", protect, getMyProgress);
router.put("/progress/:courseId", protect, toggleLesson);

// Vidéos de leçons + reprise de lecture (IDEA-025)
router.get("/video/:slug/:index", protect, streamLessonVideo);
router.put("/:slug/position/:index", protect, saveVideoPosition);
router.put("/:slug/notes/:index", protect, saveLessonNote);

// Certificats (IDEA-025) — vérification publique avant la route privée.
router.get("/certificate/verify/:certId", verifyCertificate);
router.get("/certificate/:slug", protect, getCertificate);

// Parcours guidés (IDEA-025)
router.get("/paths/list", optionalAuth, getPaths);

// Défi d'entraînement hebdo (§4.1, DEC-087) — AVANT /:slug.
router.get("/challenge/current", optionalAuth, getWeeklyChallenge);
router.post("/challenge/complete", protect, completeWeeklyChallenge);

// QCM : correction serveur, seuil 70 % (DEC-025)
router.post("/:slug/quiz/:index", protect, submitQuiz);

// Catalogue public ; le cours applique le verrouillage école en ligne (DEC-025)
router.get("/", getCourses);
// Statistiques réelles du catalogue (DEC-035) — avant /:slug.
router.get("/stats/public", getAcademyStats);
router.get("/:slug", optionalAuth, getCourseBySlug);

export default router;
