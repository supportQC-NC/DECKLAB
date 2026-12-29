// backend/routes/sceneRoutes.js — pages « scènes locales » (IDEA-053) :
// par ville, les établissements réels de la base, les offres ouvertes et les
// DJs publics de la zone. Public, pensé pour le SEO (sitemap + meta serveur).
import express from "express";
import asyncHandler from "../middleware/asyncHandler.js";
import Venue from "../models/VenueModel.js";
import Gig from "../models/GigModel.js";
import User from "../models/UserModel.js";

const router = express.Router();

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const cityMatch = (value) => new RegExp(`^${escapeRegex(String(value).trim())}$`, "i");

// Villes couvertes (agrégées depuis les fiches publiées).
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const cities = await Venue.aggregate([
      { $match: { isPublished: true, city: { $nin: [null, ""] } } },
      {
        $group: {
          _id: { city: "$city", country: "$country" },
          venues: { $sum: 1 },
          lookingForDjs: { $sum: { $cond: ["$lookingForDjs", 1, 0] } },
        },
      },
      { $sort: { venues: -1 } },
      { $limit: 120 },
    ]);
    res.json(
      cities.map((c) => ({
        city: c._id.city,
        country: c._id.country || "",
        venues: c.venues,
        lookingForDjs: c.lookingForDjs,
      }))
    );
  })
);

// Détail d'une ville : lieux, offres ouvertes, DJs publics de la zone.
router.get(
  "/:country/:city",
  asyncHandler(async (req, res) => {
    const city = decodeURIComponent(req.params.city);
    const country = decodeURIComponent(req.params.country);

    const venues = await Venue.find({
      isPublished: true,
      city: cityMatch(city),
      ...(country && country !== "-" ? { country: cityMatch(country) } : {}),
    })
      .select("name type city country lookingForDjs verificationStatus musicStyles rating reviewCount")
      .sort({ rating: -1, reviewCount: -1 })
      .limit(60);

    if (venues.length === 0) {
      res.status(404);
      throw new Error("Aucun établissement dans cette ville pour l'instant");
    }

    const [gigs, djs] = await Promise.all([
      Gig.find({ status: "open", venue: { $in: venues.map((v) => v._id) } })
        .select("title date level budget musicStyles venue")
        .populate("venue", "name city")
        .sort({ date: 1 })
        .limit(20),
      User.find({
        isProfilePublic: true,
        isActive: { $ne: false },
        "profile.city": cityMatch(city),
      })
        .select("name avatar profile.artistName profile.musicStyles profile.accentColor gamify.xp")
        .limit(24),
    ]);

    // « DJs du mois » (IDEA-036) : classement local sur l'ACTIVITÉ RÉELLE des
    // 30 derniers jours (dates acceptées ×50, publications ×5), départagé par
    // l'XP. Jamais influencé par le paiement (conformité DEC-056).
    const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const djIds = djs.map((dj) => dj._id);
    let podium = [];
    if (djIds.length > 0) {
      const [{ default: Application }, { default: Post }] = await Promise.all([
        import("../models/ApplicationModel.js"),
        import("../models/PostModel.js"),
      ]);
      const [acceptedAgg, postsAgg] = await Promise.all([
        Application.aggregate([
          { $match: { dj: { $in: djIds }, status: "accepted", handledAt: { $gte: monthAgo } } },
          { $group: { _id: "$dj", n: { $sum: 1 } } },
        ]),
        Post.aggregate([
          { $match: { author: { $in: djIds }, createdAt: { $gte: monthAgo } } },
          { $group: { _id: "$author", n: { $sum: 1 } } },
        ]),
      ]);
      const accepted = new Map(acceptedAgg.map((r) => [String(r._id), r.n]));
      const posts = new Map(postsAgg.map((r) => [String(r._id), r.n]));
      podium = djs
        .map((dj) => ({
          _id: dj._id,
          name: dj.profile?.artistName || dj.name,
          avatar: dj.avatar,
          score:
            (accepted.get(String(dj._id)) || 0) * 50 + (posts.get(String(dj._id)) || 0) * 5,
          xp: dj.gamify?.xp || 0,
        }))
        .sort((a, b) => b.score - a.score || b.xp - a.xp)
        .slice(0, 3)
        .filter((dj) => dj.score > 0 || dj.xp > 0);
    }

    res.json({
      city: venues[0].city,
      country: venues[0].country || country,
      venues,
      gigs,
      podium,
      djs: djs.map((dj) => ({
        _id: dj._id,
        name: dj.profile?.artistName || dj.name,
        avatar: dj.avatar,
        musicStyles: dj.profile?.musicStyles || [],
      })),
    });
  })
);

export default router;
