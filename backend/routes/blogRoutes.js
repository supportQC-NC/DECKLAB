import express from "express";
import {
  getPublishedArticles,
  getPublicCategories,
  getArticleBySlug,
} from "../controllers/blogController.js";

const router = express.Router();

// Routes publiques du blog : articles publiés uniquement (offre Free).
router.get("/", getPublishedArticles);
router.get("/categories", getPublicCategories);
router.get("/:slug", getArticleBySlug);

export default router;
