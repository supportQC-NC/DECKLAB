import express from "express";
import {
  getPublishedArticles,
  getPublicCategories,
  getBlogArchives,
  getArticleBySlug,
} from "../controllers/blogController.js";

const router = express.Router();

// Routes publiques du blog : articles publiés uniquement (offre Free).
// Routes nommées AVANT /:slug (sinon « archives » serait lu comme un slug).
router.get("/", getPublishedArticles);
router.get("/categories", getPublicCategories);
router.get("/archives", getBlogArchives);
router.get("/:slug", getArticleBySlug);

export default router;
