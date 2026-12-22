import path from "path";
import fs from "fs";
import multer from "multer";

// Upload d'images (DEC-017) : /uploads/blog, images uniquement, 5 Mo max.
const BLOG_DIR = path.join(path.resolve(), "uploads", "blog");
fs.mkdirSync(BLOG_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, BLOG_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const base = path
      .basename(file.originalname, ext)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .slice(0, 40);
    cb(null, `${Date.now()}-${base}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = ["image/jpeg", "image/png", "image/webp"];
  if (allowed.includes(file.mimetype)) return cb(null, true);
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
    const ext = path.extname(file.originalname).toLowerCase();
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
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${req.user._id}-${Date.now()}${ext}`);
  },
});

export const uploadAvatar = multer({
  storage: avatarStorage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 },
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

const reviewStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, REVIEWS_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${req.user._id}-${Date.now()}${ext}`);
  },
});

const proofFilter = (req, file, cb) => {
  const allowed = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
  if (allowed.includes(file.mimetype)) return cb(null, true);
  cb(new Error("Justificatif non autorisé (jpeg, png, webp ou pdf)"));
};

export const uploadReviewProof = multer({
  storage: reviewStorage,
  fileFilter: proofFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});
