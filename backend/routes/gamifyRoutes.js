import express from "express";
import asyncHandler from "../middleware/asyncHandler.js";
import { protect } from "../middleware/authMiddleware.js";
import User from "../models/UserModel.js";
import Setting from "../models/SettingModel.js";
import { levelFor } from "../services/gamifyService.js";

// Gamification (DEC-048) : mon XP, niveau, série, badges + défi de la semaine.
const router = express.Router();

router.get(
  "/me",
  protect,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).select("gamify");
    const gamify = user?.gamify || { xp: 0, streakDays: 0, badges: [] };
    const level = levelFor(gamify.xp);

    // Défi de la semaine : texte libre géré dans Paramètres (challenge.week).
    const challengeSetting = await Setting.findOne({ key: "challenge.week" });
    const challenge =
      typeof challengeSetting?.value === "string" && challengeSetting.value.trim()
        ? challengeSetting.value.trim()
        : null;

    res.json({
      xp: gamify.xp,
      level: level.key,
      levelIndex: level.index,
      nextLevel: level.nextKey,
      nextLevelXp: level.nextMinXp,
      streakDays: gamify.streakDays,
      badges: gamify.badges,
      challenge,
    });
  })
);

export default router;
