import express from "express";
import {
  getResources,
  toggleFollow,
  getMyFollows,
} from "../controllers/discoveryController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/follow", protect, toggleFollow);
router.get("/follows/mine", protect, getMyFollows);
router.get("/", getResources);

export default router;
