import express from "express";
import { rateLimit } from "express-rate-limit";
import {
  getParty,
  createRequest,
  voteRequest,
  createParty,
  getMyParties,
  getPartyAsHost,
  updateParty,
  updateRequest,
} from "../controllers/partyController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Anti-abus public : 20 demandes/votes par 10 minutes et par IP.
const publicPartyLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Doucement ! Réessayez dans quelques minutes." },
});

// ===== Hôte (DJ connecté) — déclaré AVANT /:code pour ne pas être avalé =====
router.post("/", protect, createParty);
router.get("/mine/active", protect, getMyParties);
router.get("/manage/:id", protect, getPartyAsHost);
router.patch("/manage/:id", protect, updateParty);
router.patch("/manage/:id/requests/:requestId", protect, updateRequest);

// ===== Public (sans compte) =====
router.get("/:code", getParty);
router.post("/:code/requests", publicPartyLimiter, createRequest);
router.post("/:code/requests/:id/vote", publicPartyLimiter, voteRequest);

export default router;
