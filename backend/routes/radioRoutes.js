// backend/routes/radioRoutes.js — DeckLab Radio (IDEA-038) : le flux des
// mixes publics de la communauté. ZÉRO hébergement audio : uniquement les
// liens des plateformes d'origine (SoundCloud/Mixcloud/YouTube), lus par les
// lecteurs intégrés existants. Sources réelles : participations aux concours
// + mixes de démonstration des profils publics.
import express from "express";
import asyncHandler from "../middleware/asyncHandler.js";
import User from "../models/UserModel.js";

const router = express.Router();

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const [{ default: ContestEntry }, { default: Contest }] = await Promise.all([
      import("../models/ContestEntryModel.js"),
      import("../models/ContestModel.js"),
    ]);

    const [entries, djs] = await Promise.all([
      ContestEntry.find({ mixUrl: { $exists: true, $ne: "" } })
        .populate("user", "name profile.artistName avatar isProfilePublic")
        .populate("contest", "title")
        .sort({ votes: -1, createdAt: -1 })
        .limit(40),
      User.find({
        isProfilePublic: true,
        isActive: { $ne: false },
        "profile.demoMixes.0": { $exists: true },
      })
        .select("name avatar profile.artistName profile.demoMixes profile.musicStyles")
        .limit(60),
    ]);

    const tracks = [];
    const seenUrls = new Set();
    const push = (track) => {
      if (!track.url || seenUrls.has(track.url)) return;
      seenUrls.add(track.url);
      tracks.push(track);
    };

    for (const entry of entries) {
      push({
        url: entry.mixUrl,
        title: entry.description || entry.contest?.title || "Mix du concours",
        artist: entry.user?.profile?.artistName || entry.user?.name || "DJ",
        avatar: entry.user?.avatar,
        djId: entry.user?.isProfilePublic ? entry.user?._id : null,
        source: "contest",
        votes: entry.votes || 0,
      });
    }
    for (const dj of djs) {
      for (const url of (dj.profile?.demoMixes || []).slice(0, 3)) {
        push({
          url,
          title: "Mix de démonstration",
          artist: dj.profile?.artistName || dj.name,
          avatar: dj.avatar,
          djId: dj._id,
          source: "profile",
          votes: 0,
        });
      }
    }

    res.json({ tracks });
  })
);

export default router;
