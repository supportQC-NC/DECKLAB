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
  "/scene": {
    title: "Scènes locales — clubs et DJs par ville | DeckLab",
    desc: "Explorez la scène DJ ville par ville : établissements qui engagent des DJs, offres de prestations ouvertes et DJs locaux.",
  },
  "/pricing": {
    title: "Offres et tarifs | DeckLab",
    desc: "Offres DJ et établissements : commencez gratuitement, débloquez tout avec DJ Plus ou DJ Pro — jusqu'à 2 mois offerts en payant à l'année.",
  },
  "/equipment": {
    title: "DJ Equipment — base de données du matériel DJ | DeckLab",
    desc: "Contrôleurs, platines, tables de mixage, enceintes et logiciels DJ : specs vérifiées, documentation officielle, prix indicatifs et conseils par niveau.",
  },
  "/resources": {
    title: "Ressources DJ — la bibliothèque de liens triés | DeckLab",
    desc: "Acapellas, samples, record pools, outils de production : les meilleures ressources du web pour DJs, vérifiées et classées par thèmes.",
  },
};

// Pages détaillées des modules (DEC-075) — « En savoir plus » de l'accueil.
const FEATURE_META = {
  academy: ["DJ Academy — apprendre à mixer, pas à pas", "Parcours guidés, vidéos, QCM corrigés et certificats : progressez du premier enchaînement à la performance."],
  tools: ["DJ Tools — les outils du DJ, gratuits et hors ligne", "Tap BPM, roue Camelot, calculateurs, métronome, minuteur de set : des outils pro dans le navigateur, utilisables sans connexion."],
  library: ["Music Library Manager — votre bibliothèque analysée en local", "Doublons, BPM, fichiers suspects, plans de rangement et playlists : l'analyse tourne sur votre machine, vos fichiers ne la quittent jamais."],
  discovery: ["Music Discovery — les téléchargements officiels des artistes", "Packs, acapellas, scratch tools et samples proposés par les artistes eux-mêmes — légal, trié, suivi."],
  setbuilder: ["AI Set Builder — des sets construits par l'IA", "Décrivez votre soirée : tracklist cohérente, compatibilité harmonique, progression d'énergie et transitions suggérées."],
  map: ["DJ Map — la carte 3D des lieux qui engagent des DJs", "Clubs, bars, rooftops, festivals en 3D immersive : matériel en cabine, recrutements actifs et avis de DJs."],
  booking: ["DJ Booking — de vraies offres, vos candidatures, votre agenda", "Résidences, soirées, SOS de dernière minute, open decks : candidatez avec votre profil pro, seul ou en crew."],
  equipment: ["DJ Equipment — le matériel DJ décrypté", "Contrôleurs, platines, mixers, logiciels : specs vérifiées, documentation officielle et conseils par niveau pour bien s'équiper."],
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
        type: "article", // og:type presse (DEC-079) — meilleures cartes de partage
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
  // Fiches matériel (§4.7, DEC-085) — pages SEO du module DJ Equipment.
  match = clean.match(/^\/equipment\/([a-z0-9-]+)$/);
  if (match) {
    const { default: Equipment } = await import("../models/EquipmentModel.js");
    const item = await Equipment.findOne({ slug: match[1], published: true })
      .select("name brand description photo")
      .lean();
    if (item) {
      return {
        title: `${item.brand} ${item.name} — specs, docs et avis DJ | ${SITE_NAME}`,
        desc: (item.description || "").replace(/[*_#]/g, "").slice(0, 200) || DEFAULT_DESC,
        image: item.photo,
      };
    }
  }

  // Pages modules « En savoir plus » (DEC-075).
  match = clean.match(/^\/features\/([a-z]+)$/);
  if (match && FEATURE_META[match[1]]) {
    const [title, desc] = FEATURE_META[match[1]];
    return { title: `${title} | ${SITE_NAME}`, desc };
  }

  // Pages villes (IDEA-053) : « DJ à {ville} » — référencement local.
  match = clean.match(/^\/scene\/([^/]+)\/([^/]+)$/);
  if (match) {
    const city = decodeURIComponent(match[2]);
    const country = decodeURIComponent(match[1]);
    const count = await Venue.countDocuments({
      isPublished: true,
      city: new RegExp(`^${city.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
    });
    if (count > 0) {
      return {
        title: `DJ à ${city} — clubs, bars et offres de soirées | ${SITE_NAME}`,
        desc: `${count} établissement${count > 1 ? "s" : ""} à ${city} (${country}) sur DeckLab : lieux qui engagent des DJs, offres de prestations ouvertes et DJs locaux.`,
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

// Image de partage par défaut — carte DeckLab (DEC-079) : tout partage sur
// les réseaux porte la marque, même sans visuel dédié.
const DEFAULT_OG_IMAGE = "/uploads/blog/covers/decklab-og.png";

// Injecte les balises dans le HTML du build (remplace le <title> CRA).
export const injectMeta = (html, meta, requestUrl) => {
  const title = escapeHtml(meta?.title || STATIC_META["/"].title);
  const desc = escapeHtml(meta?.desc || DEFAULT_DESC);
  // Facebook/X n'acceptent pas le SVG en og:image : les covers .svg ont une
  // version .png rasterisée au même emplacement (uploads/blog/covers).
  const rawImage = (meta?.image || DEFAULT_OG_IMAGE).replace(/\.svg$/i, ".png");
  const image = escapeHtml(new URL(rawImage, requestUrl).href);
  const tags = `
    <meta name="description" content="${desc}" data-seo="1"/>
    <meta property="og:site_name" content="${SITE_NAME}" data-seo="1"/>
    <meta property="og:title" content="${title}" data-seo="1"/>
    <meta property="og:description" content="${desc}" data-seo="1"/>
    <meta property="og:type" content="${meta?.type === "article" ? "article" : "website"}" data-seo="1"/>
    <meta property="og:url" content="${escapeHtml(requestUrl)}" data-seo="1"/>
    <meta property="og:image" content="${image}" data-seo="1"/>
    <meta property="og:image:width" content="1200" data-seo="1"/>
    <meta property="og:image:height" content="675" data-seo="1"/>
    <meta name="twitter:card" content="summary_large_image" data-seo="1"/>
    <meta name="twitter:title" content="${title}" data-seo="1"/>
    <meta name="twitter:description" content="${desc}" data-seo="1"/>
    <meta name="twitter:image" content="${image}" data-seo="1"/>`;
  return html
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace("</head>", `${tags}</head>`);
};

// sitemap.xml généré depuis la base (pages publiques réelles).
export const buildSitemap = async (origin) => {
  const { default: Equipment } = await import("../models/EquipmentModel.js");
  const [articles, courses, djs, venues, equipment] = await Promise.all([
    Article.find({ status: "published" }).select("slug updatedAt").lean(),
    Course.find({ status: "published" }).select("slug updatedAt").lean(),
    User.find({ isProfilePublic: true, isActive: { $ne: false } })
      .select("_id updatedAt")
      .limit(2000)
      .lean(),
    Venue.find({ isPublished: true }).select("_id updatedAt").limit(5000).lean(),
    Equipment.find({ published: true }).select("slug updatedAt").limit(1000).lean(),
  ]);

  // Pages villes (IDEA-053) : une URL par ville couverte.
  const cities = await Venue.aggregate([
    { $match: { isPublished: true, city: { $nin: [null, ""] } } },
    { $group: { _id: { city: "$city", country: "$country" } } },
    { $limit: 300 },
  ]);

  const urls = [
    ...Object.keys(STATIC_META).map((path) => ({ loc: path })),
    ...Object.keys(FEATURE_META).map((key) => ({ loc: `/features/${key}` })),
    ...articles.map((a) => ({ loc: `/blog/${a.slug}`, lastmod: a.updatedAt })),
    ...courses.map((c) => ({ loc: `/academy/${c.slug}`, lastmod: c.updatedAt })),
    ...equipment.map((e) => ({ loc: `/equipment/${e.slug}`, lastmod: e.updatedAt })),
    ...djs.map((d) => ({ loc: `/dj/${d._id}`, lastmod: d.updatedAt })),
    ...venues.map((v) => ({ loc: `/map?venue=${v._id}`, lastmod: v.updatedAt })),
    ...cities.map((c) => ({
      loc: `/scene/${encodeURIComponent(c._id.country || "-")}/${encodeURIComponent(c._id.city)}`,
    })),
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
