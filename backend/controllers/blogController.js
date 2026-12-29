import asyncHandler from "../middleware/asyncHandler.js";
import Article from "../models/ArticleModel.js";
import Category from "../models/CategoryModel.js";
import logAdminAction from "../services/adminLogService.js";

const PAGE_SIZE = 12;

// Applique la traduction EN si demandée et disponible (IDEA-026).
const localizeArticle = (article, lang) => {
  const doc = article.toObject ? article.toObject() : article;
  const en = lang === "en" ? doc.translations?.en : null;
  const { translations, ...rest } = doc;
  if (!en?.title) return rest;
  return {
    ...rest,
    title: en.title,
    excerpt: en.excerpt || rest.excerpt,
    content: en.content || rest.content,
  };
};

// ============================== PUBLIC ==============================

// @desc    Articles publiés (paginés, filtre catégorie)
// @route   GET /api/blog?page=&category=
// @access  Public
const getPublishedArticles = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const filter = { status: "published" };

  if (req.query.category) {
    const category = await Category.findOne({ slug: req.query.category });
    filter.category = category ? category._id : null;
  }

  // Archives mensuelles : ?month=AAAA-MM (mode média DEC-079).
  if (/^\d{4}-(0[1-9]|1[0-2])$/.test(req.query.month || "")) {
    const [y, m] = req.query.month.split("-").map(Number);
    filter.publishedAt = { $gte: new Date(y, m - 1, 1), $lt: new Date(y, m, 1) };
  }

  // Sélection de la rédaction : ?featured=1 (articles épinglés par l'admin).
  if (req.query.featured === "1") {
    filter.isFeatured = true;
  }

  // Tri « Les plus lus » (mode média DEC-079) : ?sort=views.
  const sortSpec =
    req.query.sort === "views" ? { views: -1, publishedAt: -1 } : { publishedAt: -1 };

  const total = await Article.countDocuments(filter);
  const articles = await Article.find(filter)
    .populate("category", "nameFr nameEn slug")
    .populate("author", "name")
    .sort(sortSpec)
    .skip((page - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE);

  res.json({
    articles: articles.map((article) => {
      const localized = localizeArticle(article, req.query.lang);
      // Temps de lecture (~200 mots/min) calculé serveur, contenu non envoyé.
      const words = String(localized.content || "").split(/\s+/).filter(Boolean).length;
      const { content, ...rest } = localized;
      return { ...rest, readingMinutes: Math.max(1, Math.round(words / 200)) };
    }),
    page,
    pages: Math.ceil(total / PAGE_SIZE) || 1,
    total,
  });
});

// @desc    Catégories (pour le filtre public)
// @route   GET /api/blog/categories
// @access  Public
const getPublicCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ nameFr: 1 });
  res.json(categories);
});

// @desc    Archives mensuelles : mois disponibles + nombre d'articles
// @route   GET /api/blog/archives
// @access  Public
const getBlogArchives = asyncHandler(async (req, res) => {
  const months = await Article.aggregate([
    { $match: { status: "published", publishedAt: { $ne: null } } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m", date: "$publishedAt" } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: -1 } },
    { $limit: 36 }, // 3 ans d'archives au menu, large
  ]);
  res.json(months.map((m) => ({ month: m._id, count: m.count })));
});

// @desc    Lecture d'un article publié (incrémente les vues)
// @route   GET /api/blog/:slug
// @access  Public
const getArticleBySlug = asyncHandler(async (req, res) => {
  const article = await Article.findOneAndUpdate(
    { slug: req.params.slug, status: "published" },
    { $inc: { views: 1 } },
    { new: true }
  )
    .populate("category", "nameFr nameEn slug")
    .populate("author", "name");

  if (!article) {
    res.status(404);
    throw new Error("Article introuvable");
  }
  res.json(localizeArticle(article, req.query.lang));
});

// ============================== ADMIN ==============================

// @desc    Tous les articles (brouillons compris)
// @route   GET /api/admin/blog/articles?page=&search=&status=
// @access  Admin
const getAdminArticles = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const filter = {};
  if (req.query.search) {
    const rx = new RegExp(
      String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );
    filter.title = rx;
  }
  if (["draft", "published"].includes(req.query.status)) {
    filter.status = req.query.status;
  }

  const total = await Article.countDocuments(filter);
  const articles = await Article.find(filter)
    .populate("category", "nameFr nameEn slug")
    .populate("author", "name")
    .sort({ updatedAt: -1 })
    .skip((page - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE);

  res.json({ articles, page, pages: Math.ceil(total / PAGE_SIZE) || 1, total });
});

const applyArticleBody = (article, body) => {
  const fields = ["title", "slug", "excerpt", "content", "coverImage", "language"];
  fields.forEach((f) => {
    if (body[f] !== undefined) article[f] = body[f];
  });
  if (body.isFeatured !== undefined) article.isFeatured = Boolean(body.isFeatured);
  if (body.category !== undefined) article.category = body.category || null;
  if (body.status !== undefined && ["draft", "published"].includes(body.status)) {
    if (body.status === "published" && article.status !== "published") {
      article.publishedAt = new Date();
    }
    article.status = body.status;
  }
};

// @desc    Créer un article
// @route   POST /api/admin/blog/articles
// @access  Admin
const createArticle = asyncHandler(async (req, res) => {
  const article = new Article({ author: req.user._id });
  applyArticleBody(article, req.body);
  await article.save();
  await logAdminAction(req.user, "article.create", {
    targetType: "Article",
    targetId: article._id,
    details: { title: article.title, status: article.status },
  });
  res.status(201).json(article);
});

// @desc    Mettre à jour un article
// @route   PUT /api/admin/blog/articles/:id
// @access  Admin
const updateArticle = asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.id);
  if (!article) {
    res.status(404);
    throw new Error("Article introuvable");
  }
  applyArticleBody(article, req.body);
  await article.save();
  await logAdminAction(req.user, "article.update", {
    targetType: "Article",
    targetId: article._id,
    details: { title: article.title, status: article.status },
  });
  res.json(article);
});

// @desc    Supprimer un article
// @route   DELETE /api/admin/blog/articles/:id
// @access  Admin
const deleteArticle = asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.id);
  if (!article) {
    res.status(404);
    throw new Error("Article introuvable");
  }
  await article.deleteOne();
  await logAdminAction(req.user, "article.delete", {
    targetType: "Article",
    targetId: article._id,
    details: { title: article.title },
  });
  res.json({ message: "Article supprimé" });
});

// @desc    Upload d'une image de couverture
// @route   POST /api/admin/blog/upload
// @access  Admin
const uploadCover = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error("Aucun fichier reçu");
  }
  res.status(201).json({ path: `/uploads/blog/${req.file.filename}` });
});

// @desc    Créer une catégorie
// @route   POST /api/admin/blog/categories
// @access  Admin
const createCategory = asyncHandler(async (req, res) => {
  const { nameFr, nameEn, slug } = req.body;
  const category = await Category.create({ nameFr, nameEn, slug });
  await logAdminAction(req.user, "category.create", {
    targetType: "Category",
    targetId: category._id,
    details: { nameFr, slug },
  });
  res.status(201).json(category);
});

// @desc    Supprimer une catégorie (refusé si des articles l'utilisent)
// @route   DELETE /api/admin/blog/categories/:id
// @access  Admin
const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    res.status(404);
    throw new Error("Catégorie introuvable");
  }
  const used = await Article.countDocuments({ category: category._id });
  if (used > 0) {
    res.status(400);
    throw new Error(`Catégorie utilisée par ${used} article(s) — réaffectez-les d'abord`);
  }
  await category.deleteOne();
  await logAdminAction(req.user, "category.delete", {
    targetType: "Category",
    targetId: category._id,
    details: { nameFr: category.nameFr },
  });
  res.json({ message: "Catégorie supprimée" });
});

// @desc    Générer la traduction anglaise d'un article (brouillon IA — IDEA-026)
// @route   POST /api/admin/blog/articles/:id/translate
// @access  Admin
const translateArticleAdmin = asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.id);
  if (!article) {
    res.status(404);
    throw new Error("Article introuvable");
  }
  const { translateArticle } = await import("../services/translateService.js");
  const result = await translateArticle(article);
  article.translations = {
    en: {
      title: String(result.title).slice(0, 160),
      excerpt: String(result.excerpt || "").slice(0, 300),
      content: String(result.content || ""),
      translatedAt: new Date(),
    },
  };
  await article.save();
  await logAdminAction(req.user, "article.translate", {
    targetType: "Article",
    targetId: article._id,
    details: { title: article.title },
  });
  res.json(article);
});

export {
  translateArticleAdmin,
  getPublishedArticles,
  getPublicCategories,
  getBlogArchives,
  getArticleBySlug,
  getAdminArticles,
  createArticle,
  updateArticle,
  deleteArticle,
  uploadCover,
  createCategory,
  deleteCategory,
};
