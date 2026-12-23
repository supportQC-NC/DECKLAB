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

// ===== Onboarding gamifié (IDEA-041) : checklist calculée sur les DONNÉES
// réelles ; badge + bonus XP quand tout est fait (une seule fois). =====
router.get(
  "/onboarding",
  protect,
  asyncHandler(async (req, res) => {
    const [{ default: Progress }, { default: Friendship }, { default: Post }, { addXp }] =
      await Promise.all([
        import("../models/ProgressModel.js"),
        import("../models/FriendshipModel.js"),
        import("../models/PostModel.js"),
        import("../services/gamifyService.js"),
      ]);
    const user = await User.findById(req.user._id).select(
      "avatar profile isProfilePublic gamify"
    );
    const [hasLesson, hasFriend, hasPost] = await Promise.all([
      Progress.exists({ user: user._id, "completedLessons.0": { $exists: true } }),
      Friendship.exists({
        status: "accepted",
        $or: [{ requester: user._id }, { recipient: user._id }],
      }),
      Post.exists({ author: user._id }),
    ]);

    const steps = [
      { key: "avatar", done: Boolean(user.avatar), to: "/profile" },
      {
        key: "profile",
        done: Boolean(
          user.profile?.artistName &&
            user.profile?.bio &&
            (user.profile?.musicStyles || []).length > 0
        ),
        to: "/profile?tab=pro",
      },
      { key: "lesson", done: Boolean(hasLesson), to: "/academy" },
      { key: "friend", done: Boolean(hasFriend), to: "/community?tab=friends" },
      { key: "post", done: Boolean(hasPost), to: "/community" },
      { key: "public", done: Boolean(user.isProfilePublic), to: "/profile?tab=pro" },
    ];
    const completed = steps.filter((s) => s.done).length;
    const allDone = completed === steps.length;
    const alreadyRewarded = (user.gamify?.badges || []).includes("bien_arrive");

    // Récompense unique à la complétion : badge + 50 XP.
    if (allDone && !alreadyRewarded) {
      await addXp(user._id, 50, { badges: ["bien_arrive"] });
    }

    res.json({ steps, completed, total: steps.length, rewarded: allDone });
  })
);

// ===== DeckLab Wrapped (IDEA-044) : rétrospective annuelle du DJ, calculée
// uniquement sur ses DONNÉES RÉELLES (aucun chiffre inventé). =====
router.get(
  "/wrapped",
  protect,
  asyncHandler(async (req, res) => {
    const year = Math.min(
      Math.max(parseInt(req.query.year, 10) || new Date().getFullYear(), 2024),
      new Date().getFullYear()
    );
    const from = new Date(Date.UTC(year, 0, 1));
    const to = new Date(Date.UTC(year + 1, 0, 1));
    const inYear = { $gte: from, $lt: to };

    const [
      { default: Progress },
      { default: Friendship },
      { default: Post },
      { default: Application },
      { default: Party },
      { default: PartyRequest },
      { default: ContestEntry },
    ] = await Promise.all([
      import("../models/ProgressModel.js"),
      import("../models/FriendshipModel.js"),
      import("../models/PostModel.js"),
      import("../models/ApplicationModel.js"),
      import("../models/PartyModel.js"),
      import("../models/PartyRequestModel.js"),
      import("../models/ContestEntryModel.js"),
    ]);

    const userId = req.user._id;
    const user = await User.findById(userId).select("gamify profile name createdAt");

    const [
      progressDocs,
      friends,
      posts,
      applicationsSent,
      applicationsAccepted,
      parties,
      entries,
    ] = await Promise.all([
      Progress.find({ user: userId }).select("completedLessons course"),
      Friendship.countDocuments({
        status: "accepted",
        $or: [{ requester: userId }, { recipient: userId }],
      }),
      Post.find({ author: userId, createdAt: inYear }).select("likes"),
      Application.countDocuments({ dj: userId, createdAt: inYear }),
      Application.countDocuments({ dj: userId, status: "accepted", createdAt: inYear }),
      Party.find({ host: userId, createdAt: inYear }).select("_id"),
      ContestEntry.find({ user: userId, createdAt: inYear }).select("votes"),
    ]);

    const partyRequests = parties.length
      ? await PartyRequest.countDocuments({
          party: { $in: parties.map((p) => p._id) },
          createdAt: inYear,
        })
      : 0;

    const lessonsDone = progressDocs.reduce(
      (sum, p) => sum + (p.completedLessons || []).length,
      0
    );
    const likesReceived = posts.reduce((sum, p) => sum + (p.likes || []).length, 0);
    const contestVotes = entries.reduce((sum, e) => sum + (e.votes || 0), 0);
    const level = levelFor(user?.gamify?.xp || 0);

    res.json({
      year,
      artistName: user?.profile?.artistName || user?.name,
      memberSince: user?.createdAt,
      xp: user?.gamify?.xp || 0,
      level: level.key,
      streakDays: user?.gamify?.streakDays || 0,
      badges: user?.gamify?.badges || [],
      lessonsDone,
      coursesStarted: progressDocs.length,
      friends,
      posts: posts.length,
      likesReceived,
      applicationsSent,
      applicationsAccepted,
      parties: parties.length,
      partyRequests,
      contestEntries: entries.length,
      contestVotes,
    });
  })
);

export default router;
