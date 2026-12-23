// backend/services/seoService.js — SEO des pages publiques (IDEA-024).
// En production, Express sert le build CRA : avant d'envoyer index.html, on
// injecte <title>, meta description et balises Open Graph correspondant à la
// route demandée (rendu dynamique — les robots et aperçus de partage voient
// de vraies métadonnées au lieu d'une page vide).
import Article from "../models/ArticleModel.js";
import Course from "../models/CourseModel.js";
import User from "../models/UserModel.js";
import Venue from "../models/VenueModel.js";

const SITE_NAME = "DeckLab";
const DEFAULT_DESC =
  "DeckLab — la plateforme internationale des DJs : formations, outils pro, carte mondiale des établissements, booking et communauté.";

const escapeHtml = (value) =>
  String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const STATIC_META = {
  "/": { title: "DeckLab — Le lab des DJs", desc: DEFAULT_DESC },
  "/academy": {
    title: "DJ Academy — formations DJ en ligne | DeckLab",
    desc: "Formations DJ structurées : bases du djing, enchaînements, mix harmonique, scratch… 2 premières leçons offertes, QCM corrigés, certificats.",
  },
  "/tools": {
    title: "DJ Tools — outils gratuits pour DJs | DeckLab",
    desc: "Tap BPM, roue Camelot, calculateur de pitch, métronome, séparation de stems, minuteur de set… Les outils essentiels du DJ, gratuits.",
  },
  "/map": {
    title: "DJ Map — carte mondiale des clubs et bars | DeckLab",
    desc: "La carte interactive des établissements qui engagent des DJs : clubs, bars, rooftops, festivals — avis de DJs et recrutements actifs.",
  },
  "/booking": {
    title: "DJ Booking — offres de prestations | DeckLab",
    desc: "Les établissements publient leurs soirées, les DJs candidatent : dates, styles, budgets et matériel fournis.",
  },
  "/djs": {
    title: "Annuaire des DJs | DeckLab",
    desc: "Découvrez les DJs de la communauté DeckLab : styles, niveaux, démos et réseaux.",
  },
  "/blog": {
    title: "Blog DJ — actualités, guides et tutoriels | DeckLab",
    desc: "Actualités DJ, guides matériel, techniques de mix et découvertes musicales.",
  },
  "/contest": {
    title: "Concours de mix mensuel | DeckLab",
    desc: "Participez au concours de mix DeckLab du mois : thème imposé, vote de la communauté.",
  },
};

// Métadonnées pour une route publique donnée (null = défaut).
export const metaForPath = async (path) => {
  const clean = String(path || "/").split("?")[0].replace(/\/+$/, "") || "/";
  if (STATIC_META[clean]) return STATIC_META[clean];

  let match = clean.match(/^\/blog\/([a-z0-9-]+)$/);
  if (match) {
    const article = await Article.findOne({ slug: match[1], status: "published" })
      .select("title excerpt coverImage")
      .lean();
    if (article) {
      return {
        title: `${article.title} | ${SITE_NAME}`,
        desc: article.excerpt || DEFAULT_DESC,
        image: article.coverImage,
      };
    }
  }
  match = clean.match(/^\/academy\/([a-z0-9-]+)$/);
  if (match) {
    const course = await Course.findOne({ slug: match[1], status: "published" })
      .select("title description coverImage")
      .lean();
    if (course) {
      return {
        title: `${course.title} — formation DJ | ${SITE_NAME}`,
        desc: course.description || DEFAULT_DESC,
        image: course.coverImage,
      };
    }
  }
  match = clean.match(/^\/dj\/([a-f0-9]{24})$/);
  if (match) {
    const dj = await User.findOne({ _id: match[1], isProfilePublic: true })
      .select("name profile.artistName profile.bio avatar")
      .lean();
    if (dj) {
      return {
        title: `${dj.profile?.artistName || dj.name} — DJ | ${SITE_NAME}`,
        desc: (dj.profile?.bio || "").slice(0, 200) || DEFAULT_DESC,
        image: dj.avatar,
      };
    }
  }
  return null;
};

// Injecte les balises dans le HTML du build (remplace le <title> CRA).
export const injectMeta = (html, meta, requestUrl) => {
  const title = escapeHtml(meta?.title || STATIC_META["/"].title);
  const desc = escapeHtml(meta?.desc || DEFAULT_DESC);
  const image = meta?.image
    ? escapeHtml(new URL(meta.image, requestUrl).href)
    : "";
  const tags = `
    <meta name="description" content="${desc}" data-seo="1"/>
    <meta property="og:site_name" content="${SITE_NAME}" data-seo="1"/>
    <meta property="og:title" content="${title}" data-seo="1"/>
    <meta property="og:description" content="${desc}" data-seo="1"/>
    <meta property="og:type" content="website" data-seo="1"/>
    <meta property="og:url" content="${escapeHtml(requestUrl)}" data-seo="1"/>
    ${image ? `<meta property="og:image" content="${image}" data-seo="1"/>` : ""}
    <meta name="twitter:card" content="${image ? "summary_large_image" : "summary"}" data-seo="1"/>`;
  return html
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace("</head>", `${tags}</head>`);
};

// sitemap.xml généré depuis la base (pages publiques réelles).
export const buildSitemap = async (origin) => {
  const [articles, courses, djs, venues] = await Promise.all([
    Article.find({ status: "published" }).select("slug updatedAt").lean(),
    Course.find({ status: "published" }).select("slug updatedAt").lean(),
    User.find({ isProfilePublic: true, isActive: { $ne: false } })
      .select("_id updatedAt")
      .limit(2000)
      .lean(),
    Venue.find({ isPublished: true }).select("_id updatedAt").limit(5000).lean(),
  ]);

  const urls = [
    ...Object.keys(STATIC_META).map((path) => ({ loc: path })),
    ...articles.map((a) => ({ loc: `/blog/${a.slug}`, lastmod: a.updatedAt })),
    ...courses.map((c) => ({ loc: `/academy/${c.slug}`, lastmod: c.updatedAt })),
    ...djs.map((d) => ({ loc: `/dj/${d._id}`, lastmod: d.updatedAt })),
    ...venues.map((v) => ({ loc: `/map?venue=${v._id}`, lastmod: v.updatedAt })),
  ];

  const body = urls
    .map(
      (u) =>
        `<url><loc>${origin}${escapeHtml(u.loc)}</loc>${
          u.lastmod ? `<lastmod>${new Date(u.lastmod).toISOString().slice(0, 10)}</lastmod>` : ""
        }</url>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>`;
};
