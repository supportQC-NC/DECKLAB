import mongoose from "mongoose";

// Catégories du blog — bilingues (CLAUDE.md §12), identifiées par slug.
const categorySchema = new mongoose.Schema(
  {
    nameFr: { type: String, required: [true, "Le nom (FR) est requis"], trim: true },
    nameEn: { type: String, required: [true, "Le nom (EN) est requis"], trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9-]+$/, "Slug invalide (a-z, 0-9, tirets)"],
    },
  },
  { timestamps: true }
);

const Category = mongoose.model("Category", categorySchema);
export default Category;
