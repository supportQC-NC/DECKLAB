// scripts/seedResourceTags.js — thèmes, badges ET bibliothèque de départ du
// module Ressources (DEC-078). N'écrase jamais l'existant : upsert par
// (kind, slug) pour les tags, par URL pour les ressources (l'admin prime).
// Les ressources seedées sont des références reconnues du monde DJ.
// Usage : npm run resources:seed
import "../loadEnv.js";
import mongoose from "mongoose";
import ResourceTag from "../models/ResourceTagModel.js";
import ResourceLink from "../models/ResourceLinkModel.js";
import ResourceCollection from "../models/ResourceCollectionModel.js";
import User from "../models/UserModel.js";

const THEMES = [
  { slug: "tuto-rekordbox", nameFr: "Tutos Rekordbox", nameEn: "Rekordbox tutorials", order: 1 },
  { slug: "tuto-serato", nameFr: "Tutos Serato", nameEn: "Serato tutorials", order: 2 },
  { slug: "scratch", nameFr: "Scratch & turntablism", nameEn: "Scratch & turntablism", order: 3 },
  { slug: "mix-harmonique", nameFr: "Mix harmonique", nameEn: "Harmonic mixing", order: 4 },
  { slug: "production", nameFr: "Production & edits", nameEn: "Production & edits", order: 5 },
  { slug: "sites-musique", nameFr: "Sites de musique", nameEn: "Music sites", order: 6 },
  { slug: "mashups-acapellas", nameFr: "Mashups & acapellas", nameEn: "Mashups & acapellas", order: 7 },
  { slug: "materiel", nameFr: "Matériel DJ", nameEn: "DJ gear", order: 8 },
  { slug: "carriere", nameFr: "Carrière & business", nameEn: "Career & business", order: 9 },
];

const BADGES = [
  { slug: "gratuit", nameFr: "Gratuit", nameEn: "Free", color: "#22C55E", order: 1 },
  { slug: "payant", nameFr: "Payant", nameEn: "Paid", color: "#F59E0B", order: 2 },
  { slug: "video", nameFr: "Vidéo", nameEn: "Video", color: "#E879F9", order: 3 },
  { slug: "article", nameFr: "Article", nameEn: "Article", color: "#38BDF8", order: 4 },
  { slug: "fr", nameFr: "FR", nameEn: "FR", color: "#8B2FF5", order: 5 },
  { slug: "en", nameFr: "EN", nameEn: "EN", color: "#A24BFF", order: 6 },
  { slug: "incontournable", nameFr: "Incontournable", nameEn: "Must-have", color: "#EF4444", order: 7 },
];

// Bibliothèque de départ — [thème, titre, url, description, badges].
const RESOURCES = [
  // ===== Tutos Rekordbox =====
  ["tuto-rekordbox", "rekordbox — site officiel & manuel", "https://rekordbox.com/", "Téléchargement, manuel complet et notes de version du logiciel Pioneer DJ. Le point de départ de toute préparation sur CDJ/XDJ.", ["gratuit", "en", "incontournable"]],
  ["tuto-rekordbox", "Pioneer DJ — chaîne YouTube officielle", "https://www.youtube.com/@PioneerDJglobal", "Tutoriels officiels, présentations matériel et performances — la référence pour maîtriser l'écosystème rekordbox/CDJ.", ["gratuit", "video", "en"]],
  // ===== Tutos Serato =====
  ["tuto-serato", "Serato — site officiel & guides", "https://serato.com/", "Téléchargements, guides d'installation DVS et compatibilité matériel pour Serato DJ Pro et Serato Stems.", ["gratuit", "en", "incontournable"]],
  ["tuto-serato", "Serato — chaîne YouTube", "https://www.youtube.com/@Serato", "Tutos officiels, astuces Stems et Flip, sessions d'artistes enregistrées sur Serato.", ["gratuit", "video", "en"]],
  // ===== Scratch & turntablism =====
  ["scratch", "DMC World DJ Championships", "https://www.dmcworld.com/", "L'institution des battles de turntablism depuis les années 80 : archives, résultats et inscriptions.", ["gratuit", "en"]],
  ["scratch", "DJ Angelo — tutos scratch & routines", "https://www.youtube.com/@DJangeloOfficial", "Des tutoriels de scratch et de routines parmi les plus pédagogiques du web, tous niveaux.", ["gratuit", "video", "en", "incontournable"]],
  ["scratch", "Studio Scratches", "https://www.studioscratches.com/", "Cours de scratch structurés, exercices pas à pas et communauté dédiée au turntablism.", ["gratuit", "video", "en"]],
  // ===== Mix harmonique =====
  ["mix-harmonique", "Mixed In Key", "https://mixedinkey.com/", "Le logiciel de référence pour l'analyse de tonalité et d'énergie — à la base de la popularisation de la roue Camelot.", ["payant", "en", "incontournable"]],
  // ===== Production & edits =====
  ["production", "Splice", "https://splice.com/", "La plus grosse banque de samples, presets et stems par abonnement — incontournable pour fabriquer edits et mashups.", ["payant", "en", "incontournable"]],
  ["production", "Loopmasters", "https://www.loopmasters.com/", "Packs de samples et boucles libres de droits, classés par genre, à l'achat définitif.", ["payant", "en"]],
  ["production", "EDMProd — guides de production", "https://www.edmprod.com/", "Articles et guides gratuits très complets pour progresser en production électronique.", ["gratuit", "article", "en"]],
  ["production", "Point Blank Music School — YouTube", "https://www.youtube.com/@PointBlankMusicSchool", "Masterclasses et tutoriels gratuits d'une des écoles de musique électronique les plus réputées.", ["gratuit", "video", "en"]],
  // ===== Sites de musique =====
  ["sites-musique", "Beatport", "https://www.beatport.com/", "LA boutique de référence des musiques électroniques : charts par genre, nouveautés, qualité lossless.", ["payant", "en", "incontournable"]],
  ["sites-musique", "Bandcamp", "https://bandcamp.com/", "Acheter directement aux artistes et labels indépendants — souvent en prix libre, toujours en haute qualité.", ["gratuit", "en"]],
  ["sites-musique", "Traxsource", "https://www.traxsource.com/", "La boutique préférée des DJs house, soulful et underground — charts pointus et exclusivités.", ["payant", "en"]],
  ["sites-musique", "Juno Download", "https://www.junodownload.com/", "Catalogue immense tous genres électroniques, nouveautés quotidiennes et bonnes affaires.", ["payant", "en"]],
  ["sites-musique", "Free Music Archive", "https://freemusicarchive.org/", "Musique libre et gratuite sous licences Creative Commons — pratique pour les mixes publiés en ligne.", ["gratuit", "en"]],
  ["sites-musique", "SoundCloud", "https://soundcloud.com/", "Le réservoir mondial de remixes, bootlegs et démos — beaucoup de téléchargements gratuits offerts par les artistes.", ["gratuit", "en"]],
  // ===== Mashups & acapellas =====
  ["mashups-acapellas", "Voclr.it", "https://www.voclr.it/", "La plus grande banque d'acapellas gratuites pour DJs et producteurs — parfait pour préparer ses mashups.", ["gratuit", "en", "incontournable"]],
  ["mashups-acapellas", "Acapellas4U", "https://www.acapellas4u.co.uk/", "Communauté historique d'acapellas gratuites, avec recherche par BPM et tonalité.", ["gratuit", "en"]],
  ["mashups-acapellas", "ccMixter", "https://ccmixter.org/", "Acapellas et stems sous Creative Commons, réutilisables légalement dans vos remixes et mashups.", ["gratuit", "en"]],
  ["mashups-acapellas", "DJcity", "https://www.djcity.com/", "Record pool de référence open format : exclusivités, edits et versions DJ-friendly mises à jour chaque jour.", ["payant", "en"]],
  ["mashups-acapellas", "BPM Supreme", "https://www.bpmsupreme.com/", "Record pool très fourni (versions clean/dirty, intros, acapellas) pour les DJs mobiles et clubs.", ["payant", "en"]],
  // ===== Matériel DJ =====
  ["materiel", "DJ TechTools", "https://djtechtools.com/", "Tests de matériel, techniques et mappings — le site tech de référence de la communauté DJ.", ["gratuit", "article", "en", "incontournable"]],
  ["materiel", "DJWORX", "https://djworx.com/", "Analyses et tests de matériel DJ sans langue de bois, par des passionnés du turntablism.", ["gratuit", "article", "en"]],
  ["materiel", "Crossfader — tutos & tests matériel", "https://www.youtube.com/@crossfaderofficial", "Tutoriels par contrôleur et comparatifs de matériel en vidéo, très adaptés aux débutants.", ["gratuit", "video", "en"]],
  // ===== Carrière & business =====
  ["carriere", "Digital DJ Tips", "https://www.digitaldjtips.com/", "Des milliers d'articles et de conseils carrière : trouver des dates, se vendre, progresser. Pédagogie exemplaire.", ["gratuit", "article", "en", "incontournable"]],
  ["carriere", "Resident Advisor", "https://ra.co/", "L'agenda mondial des soirées électroniques : actus, interviews et billetterie — indispensable pour suivre sa scène.", ["gratuit", "en"]],
  ["carriere", "Tsugi", "https://www.tsugi.fr/", "Le magazine français des musiques électroniques : actus, interviews et chroniques en français.", ["gratuit", "article", "fr"]],
  ["carriere", "Mixmag", "https://mixmag.net/", "Magazine international de la culture club : actualités, mixes exclusifs et enquêtes sur l'industrie.", ["gratuit", "article", "en"]],
];

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  let created = 0;
  for (const list of [
    THEMES.map((t) => ({ ...t, kind: "theme" })),
    BADGES.map((b) => ({ ...b, kind: "badge" })),
  ]) {
    for (const tag of list) {
      const result = await ResourceTag.updateOne(
        { kind: tag.kind, slug: tag.slug },
        { $setOnInsert: tag },
        { upsert: true }
      );
      if (result.upsertedCount) created += 1;
    }
  }
  console.log(`✅ Ressources : ${created} thème(s)/badge(s) créés (existants préservés).`);

  // ===== Bibliothèque de départ =====
  const admin = await User.findOne({ role: { $in: ["superadmin", "admin"] } })
    .sort({ role: -1 })
    .select("_id");
  if (!admin) {
    console.log("ℹ️ Aucun admin en base : bibliothèque de départ non seedée.");
  } else {
    const tags = await ResourceTag.find().lean();
    const themeBySlug = Object.fromEntries(
      tags.filter((t) => t.kind === "theme").map((t) => [t.slug, t._id])
    );
    const badgeBySlug = Object.fromEntries(
      tags.filter((t) => t.kind === "badge").map((t) => [t.slug, t._id])
    );
    let links = 0;
    for (const [themeSlug, title, url, description, badgeSlugs] of RESOURCES) {
      const theme = themeBySlug[themeSlug];
      if (!theme) continue;
      const result = await ResourceLink.updateOne(
        { url },
        {
          $setOnInsert: {
            title,
            url,
            description,
            theme,
            badges: badgeSlugs.map((slug) => badgeBySlug[slug]).filter(Boolean),
            status: "approved",
            proposedBy: admin._id,
            moderatedBy: admin._id,
            moderatedAt: new Date(),
          },
        },
        { upsert: true }
      );
      if (result.upsertedCount) links += 1;
    }
    console.log(`✅ Bibliothèque : ${links} ressource(s) créées sur ${RESOURCES.length} (existantes préservées).`);

    // ===== Collections éditoriales de départ (upsert par slug) =====
    const COLLECTIONS = [
      {
        slug: "kit-debutant",
        nameFr: "Kit du débutant",
        nameEn: "Beginner's kit",
        descFr: "Tout pour démarrer : les logiciels officiels, des tutos vidéo clairs et les meilleurs conseils carrière.",
        descEn: "Everything to get started: official software, clear video tutorials and the best career advice.",
        order: 1,
        urls: ["https://rekordbox.com/", "https://serato.com/", "https://www.youtube.com/@crossfaderofficial", "https://www.digitaldjtips.com/"],
      },
      {
        slug: "special-mashup",
        nameFr: "Spécial mashup",
        nameEn: "Mashup special",
        descFr: "Acapellas gratuites, stems légaux et samples : la panoplie complète pour fabriquer vos propres mashups.",
        descEn: "Free acapellas, legal stems and samples: the full toolkit to craft your own mashups.",
        order: 2,
        urls: ["https://www.voclr.it/", "https://www.acapellas4u.co.uk/", "https://ccmixter.org/", "https://splice.com/"],
      },
    ];
    let cols = 0;
    for (const { urls, ...col } of COLLECTIONS) {
      const found = await ResourceLink.find({ url: { $in: urls } }).select("_id url").lean();
      const byUrl = Object.fromEntries(found.map((r) => [r.url, r._id]));
      const result = await ResourceCollection.updateOne(
        { slug: col.slug },
        { $setOnInsert: { ...col, resources: urls.map((u) => byUrl[u]).filter(Boolean) } },
        { upsert: true }
      );
      if (result.upsertedCount) cols += 1;
    }
    console.log(`✅ Collections : ${cols} créée(s) sur ${COLLECTIONS.length} (existantes préservées).`);

    // ===== Première ressource de la semaine (si aucune) =====
    const hasPick = await ResourceLink.exists({ isPick: true });
    if (!hasPick) {
      await ResourceLink.updateOne(
        { url: "https://www.voclr.it/" },
        { $set: { isPick: true } }
      );
      console.log("⭐ Ressource de la semaine initiale : Voclr.it");
    }
  }

  await mongoose.disconnect();
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
