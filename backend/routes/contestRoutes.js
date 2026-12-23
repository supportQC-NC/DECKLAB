import express from "express";
import {
  getCurrentContest,
  getLastWinner,
  submitEntry,
  voteEntry,
} from "../controllers/contestController.js";
import { protect } from "../middleware/authMiddleware.js";
import optionalAuth from "../middleware/optionalAuth.js";

// Concours de mix mensuel (DEC-050) — côté public/participants.
const router = express.Router();

router.get("/current", optionalAuth, getCurrentContest);
router.get("/last-winner", getLastWinner);
router.post("/:id/entries", protect, submitEntry);
router.post("/:id/vote", protect, voteEntry);

export default router;
