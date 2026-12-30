import path from "path";
import fs from "fs";
import multer from "multer";

// ===== Durcissement images (audit 2026-12-30, faille #2) =====
// L'extension STOCKÉE est dérivée du type MIME validé — JAMAIS de
// l'originalname : un « x.html » déclaré image/png devenait une page HTML
// servie sur l'origine du site (XSS stocké). Double contrôle : le MIME ET
// l'extension d'origine doivent être des formats image autorisés.
const IMAGE_EXT_BY_MIME = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };
const IMAGE_ORIG_EXTS = [".jpg", ".jpeg", ".png", ".webp"];
const imageExt = (file) => IMAGE_EXT_BY_MIME[file.mimetype] || ".jpg";

// Upload d'images (DEC-017) : /uploads/blog, images uniquement, 5 Mo max.
const BLOG_DIR = path.join(path.resolve(), "uploads", "blog");
fs.mkdirSync(BLOG_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, BLOG_DIR),
  filename: (req, file, cb) => {
    const ext = imageExt(file);
    const base = path
      .basename(file.originalname, path.extname(file.originalname))
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .slice(0, 40);
    cb(null, `${Date.now()}-${base}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const origExt = path.extname(file.originalname).toLowerCase();
  if (IMAGE_EXT_BY_MIME[file.mimetype] && IMAGE_ORIG_EXTS.includes(origExt)) {
    return cb(null, true);
  }
  cb(new Error("Format d'image non autorisé (jpeg, png, webp)"));
};

export const uploadBlogImage = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

// Photos d'établissements (DEC-018) : mêmes règles, dossier /uploads/venues.
const VENUES_DIR = path.join(path.resolve(), "uploads", "venues");
fs.mkdirSync(VENUES_DIR, { recursive: true });

const venueStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, VENUES_DIR),
  filename: (req, file, cb) => {
    const ext = imageExt(file); // extension depuis le MIME validé (audit #2)
    const base = path
      .basename(file.originalname, ext)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .slice(0, 40);
    cb(null, `${Date.now()}-${base}${ext}`);
  },
});

export const uploadVenueImage = multer({
  storage: venueStorage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

// Avatars utilisateurs (DEC-026) : /uploads/avatars, 2 Mo max.
const AVATARS_DIR = path.join(path.resolve(), "uploads", "avatars");
fs.mkdirSync(AVATARS_DIR, { recursive: true });

const avatarStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, AVATARS_DIR),
  filename: (req, file, cb) => {
    const ext = imageExt(file); // extension depuis le MIME validé (audit #2)
    cb(null, `${req.user._id}-${Date.now()}${ext}`);
  },
});

export const uploadAvatar = multer({
  storage: avatarStorage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 },
});

// Photos d'annonces marketplace (IDEA-045) : /uploads/market, 4 Mo.
const MARKET_DIR = path.join(path.resolve(), "uploads", "market");
fs.mkdirSync(MARKET_DIR, { recursive: true });

const marketStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, MARKET_DIR),
  filename: (req, file, cb) => {
    const ext = imageExt(file); // extension depuis le MIME validé (audit #2)
    cb(null, `${req.user._id}-${Date.now()}${ext}`);
  },
});

export const uploadListingImage = multer({
  storage: marketStorage,
  fileFilter,
  limits: { fileSize: 4 * 1024 * 1024 },
});

// Photos des publications communautaires (DEC-065) : /uploads/posts, 4 Mo.
const POSTS_DIR = path.join(path.resolve(), "uploads", "posts");
fs.mkdirSync(POSTS_DIR, { recursive: true });

const postStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, POSTS_DIR),
  filename: (req, file, cb) => {
    const ext = imageExt(file); // extension depuis le MIME validé (audit #2)
    cb(null, `${req.user._id}-${Date.now()}${ext}`);
  },
});

export const uploadPostImage = multer({
  storage: postStorage,
  fileFilter,
  limits: { fileSize: 4 * 1024 * 1024 },
});

// Vidéos de leçons Academy (IDEA-025) : /uploads/videos, PRIVÉES (servies via
// l'API après contrôle d'accès au cours), MP4/WebM, 300 Mo max.
const VIDEOS_DIR = path.join(path.resolve(), "uploads", "videos");
fs.mkdirSync(VIDEOS_DIR, { recursive: true });

const videoStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, VIDEOS_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`);
  },
});

const videoFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (["video/mp4", "video/webm"].includes(file.mimetype) && [".mp4", ".webm"].includes(ext)) {
    return cb(null, true);
  }
  cb(new Error("Format vidéo non autorisé (MP4 ou WebM)"));
};

export const uploadLessonVideo = multer({
  storage: videoStorage,
  fileFilter: videoFilter,
  limits: { fileSize: 300 * 1024 * 1024 },
});

// Bannières de page DJ (IDEA-029) : /uploads/covers, 4 Mo.
const COVERS_DIR = path.join(path.resolve(), "uploads", "covers");
fs.mkdirSync(COVERS_DIR, { recursive: true });

const coverStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, COVERS_DIR),
  filename: (req, file, cb) => {
    const ext = imageExt(file); // extension depuis le MIME validé (audit #2)
    cb(null, `${req.user._id}-${Date.now()}${ext}`);
  },
});

export const uploadCover = multer({
  storage: coverStorage,
  fileFilter,
  limits: { fileSize: 4 * 1024 * 1024 },
});

// Photos de presse EPK (DEC-081) : /uploads/press, 4 Mo, 2 max par profil.
const PRESS_DIR = path.join(path.resolve(), "uploads", "press");
fs.mkdirSync(PRESS_DIR, { recursive: true });

const pressStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, PRESS_DIR),
  filename: (req, file, cb) => {
    const ext = imageExt(file); // extension depuis le MIME validé (audit #2)
    cb(null, `${req.user._id}-${Date.now()}${ext}`);
  },
});

export const uploadPressPhoto = multer({
  storage: pressStorage,
  fileFilter,
  limits: { fileSize: 4 * 1024 * 1024 },
});

// Morceaux pour la séparation de stems (DEC-031) : /uploads/stems/in, 50 Mo.
// Formats décodables par Demucs 4.1 sans FFmpeg : MP3, WAV, FLAC, OGG.
const STEMS_IN_DIR = path.join(path.resolve(), "uploads", "stems", "in");
fs.mkdirSync(STEMS_IN_DIR, { recursive: true });

const stemStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, STEMS_IN_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${req.user._id}-${Date.now()}${ext}`);
  },
});

const AUDIO_MIMES = [
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/x-wav",
  "audio/wave",
  "audio/flac",
  "audio/x-flac",
  "audio/ogg",
  "application/ogg",
];
const AUDIO_EXTS = [".mp3", ".wav", ".flac", ".ogg"];

const audioFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  // Les navigateurs annoncent des mimetypes variables : on vérifie aussi
  // l'extension (Demucs re-décode le contenu de toute façon).
  if (AUDIO_MIMES.includes(file.mimetype) && AUDIO_EXTS.includes(ext)) {
    return cb(null, true);
  }
  cb(new Error("Format audio non autorisé (MP3, WAV, FLAC ou OGG)"));
};

export const uploadStemTrack = multer({
  storage: stemStorage,
  fileFilter: audioFilter,
  limits: { fileSize: 50 * 1024 * 1024 },
});

// Justificatifs d'avis (DEC-034) : PRIVÉS (jamais servis statiquement),
// visibles de la modération uniquement. Images ou PDF, 5 Mo.
const REVIEWS_DIR = path.join(path.resolve(), "uploads", "reviews");
fs.mkdirSync(REVIEWS_DIR, { recursive: true });

const PROOF_EXT_BY_MIME = { ...IMAGE_EXT_BY_MIME, "application/pdf": ".pdf" };

const reviewStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, REVIEWS_DIR),
  filename: (req, file, cb) => {
    const ext = PROOF_EXT_BY_MIME[file.mimetype] || ".bin"; // audit #2
    cb(null, `${req.user._id}-${Date.now()}${ext}`);
  },
});

const proofFilter = (req, file, cb) => {
  if (PROOF_EXT_BY_MIME[file.mimetype]) return cb(null, true);
  cb(new Error("Justificatif non autorisé (jpeg, png, webp ou pdf)"));
};

export const uploadReviewProof = multer({
  storage: reviewStorage,
  fileFilter: proofFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});
