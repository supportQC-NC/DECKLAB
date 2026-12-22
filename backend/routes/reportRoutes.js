import express from "express";
import { createReport } from "../controllers/moderationController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Tout utilisateur connecté peut signaler un contenu.
router.post("/", protect, createReport);

export default router;
