import mongoose from "mongoose";

// Thèmes et badges du module Ressources (DEC-078) — gérés par les admins.
// kind "theme" : classement principal (ex. Tuto Rekordbox, Scratch…).
// kind "badge" : étiquette transverse colorée (ex. Gratuit, Vidéo, EN…).
// Distinct des catégories du blog (CategoryModel) et des types Discovery.
const resourceTagSchema = new mongoose.Schema(
  {
    kind: { type: String, enum: ["theme", "badge"], required: true },
    nameFr: { type: String, required: [true, "Le nom (FR) est requis"], trim: true, maxlength: 60 },
    nameEn: { type: String, required: [true, "Le nom (EN) est requis"], trim: true, maxlength: 60 },
    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9-]+$/, "Slug invalide (a-z, 0-9, tirets)"],
    },
    // Couleur d'affichage (badges surtout) — hexadécimale charte Néon Club.
    color: {
      type: String,
      trim: true,
      match: [/^#[0-9a-fA-F]{6}$/, "Couleur hexadécimale invalide (#RRGGBB)"],
      default: "#8B2FF5",
    },
    order: { type: Number, default: 0 }, // tri d'affichage
  },
  { timestamps: true }
);

// Un slug unique par famille (un thème et un badge peuvent partager un slug).
resourceTagSchema.index({ kind: 1, slug: 1 }, { unique: true });

const ResourceTag = mongoose.model("ResourceTag", resourceTagSchema);
export default ResourceTag;
