import mongoose from "mongoose";

// Collections éditoriales du module Ressources (DEC-078) : des sélections
// nommées composées par l'admin (« Kit du débutant », « Spécial mashup »…),
// affichées en tête de la bibliothèque des abonnés.
const resourceCollectionSchema = new mongoose.Schema(
  {
    nameFr: { type: String, required: [true, "Le nom (FR) est requis"], trim: true, maxlength: 80 },
    nameEn: { type: String, required: [true, "Le nom (EN) est requis"], trim: true, maxlength: 80 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9-]+$/, "Slug invalide (a-z, 0-9, tirets)"],
    },
    descFr: { type: String, trim: true, maxlength: 300 },
    descEn: { type: String, trim: true, maxlength: 300 },
    resources: [{ type: mongoose.Schema.Types.ObjectId, ref: "ResourceLink" }],
    order: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const ResourceCollection = mongoose.model("ResourceCollection", resourceCollectionSchema);
export default ResourceCollection;
