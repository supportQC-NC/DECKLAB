// backend/routes/searchRoutes.js — recherche globale (IDEA-040) :
// un seul endpoint qui interroge tous les contenus publics, résultats
// groupés par type (5 max par groupe), insensible à la casse.
import express from "express";
import { rateLimit } from "express-rate-limit";
import asyncHandler from "../middleware/asyncHandler.js";
import Course from "../models/CourseModel.js";
import Article from "../models/ArticleModel.js";
import User from "../models/UserModel.js";
import Venue from "../models/VenueModel.js";
import Gig from "../models/GigModel.js";

const router = express.Router();

const searchLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Trop de recherches — réessayez dans quelques minutes." },
});

router.get(
  "/",
  searchLimiter,
  asyncHandler(async (req, res) => {
    const q = String(req.query.q || "").trim().slice(0, 80);
    if (q.length < 2) {
      return res.json({ courses: [], articles: [], djs: [], venues: [], gigs: [] });
    }
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");

    const [courses, articles, djs, venues, gigs] = await Promise.all([
      Course.find({ status: "published", $or: [{ title: rx }, { description: rx }] })
        .select("title slug level")
        .limit(5)
        .lean(),
      Article.find({ status: "published", $or: [{ title: rx }, { excerpt: rx }] })
        .select("title slug")
        .limit(5)
        .lean(),
      User.find({
        isProfilePublic: true,
        isActive: { $ne: false },
        $or: [{ name: rx }, { "profile.artistName": rx }, { "profile.musicStyles": rx }],
      })
        .select("name avatar profile.artistName profile.city")
        .limit(5)
        .lean(),
      Venue.find({ isPublished: true, $or: [{ name: rx }, { city: rx }] })
        .select("name city country type")
        .limit(5)
        .lean(),
      Gig.find({ status: "open", date: { $gte: new Date() }, title: rx })
        .select("title date")
        .limit(5)
        .lean(),
    ]);

    res.json({
      courses: courses.map((c) => ({ title: c.title, slug: c.slug, level: c.level })),
      articles: articles.map((a) => ({ title: a.title, slug: a.slug })),
      djs: djs.map((u) => ({
        _id: u._id,
        name: u.profile?.artistName || u.name,
        city: u.profile?.city || "",
        avatar: u.avatar,
      })),
      venues: venues.map((v) => ({ _id: v._id, name: v.name, city: v.city, type: v.type })),
      gigs: gigs.map((g) => ({ _id: g._id, title: g.title, date: g.date })),
    });
  })
);

export default router;
