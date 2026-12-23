import express from "express";
import {
  getCrews,
  createCrew,
  joinCrew,
  leaveCrew,
  handleJoinRequest,
  getMyCrewRequests,
} from "../controllers/crewController.js";
import { protect } from "../middleware/authMiddleware.js";

// Crews — collectifs de DJs (IDEA-043).
const router = express.Router();

router.use(protect);
router.get("/", getCrews);
router.post("/", createCrew);
router.get("/mine/requests", getMyCrewRequests);
router.post("/:id/join", joinCrew);
router.post("/:id/leave", leaveCrew);
router.put("/:id/requests/:userId", handleJoinRequest);

export default router;
