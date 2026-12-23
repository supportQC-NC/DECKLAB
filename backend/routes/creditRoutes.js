import express from "express";
import asyncHandler from "../middleware/asyncHandler.js";
import { protect } from "../middleware/authMiddleware.js";
import CreditTransaction from "../models/CreditTransactionModel.js";
import {
  getBalance,
  getCreditCosts,
  getCreditPacks,
} from "../services/creditService.js";

// Crédits IA (DEC-037) : solde, barème, packs et historique de l'utilisateur.
const router = express.Router();
router.use(protect);

// @desc    Mon solde + barème + packs de recharge
// @route   GET /api/credits/me
router.get(
  "/me",
  asyncHandler(async (req, res) => {
    const [balance, costs, packs] = await Promise.all([
      getBalance(req.user._id),
      getCreditCosts(),
      getCreditPacks(),
    ]);
    res.json({ balance, costs, packs });
  })
);

// @desc    Mes 30 derniers mouvements de crédits
// @route   GET /api/credits/history
router.get(
  "/history",
  asyncHandler(async (req, res) => {
    const transactions = await CreditTransaction.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(30);
    res.json(transactions);
  })
);

export default router;
