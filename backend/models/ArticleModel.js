import mongoose from "mongoose";

// Articles du blog (DEC-017) : contenu Markdown, brouillon/publié,
// une langue par article (fr/en).
const articleSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Le titre est requis"], trim: true, maxlength: 160 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9-]+$/, "Slug invalide (a-z, 0-9, tirets)"],
    },
    excerpt: { type: String, trim: true, maxlength: 300 },
    content: { type: String, required: [true, "Le contenu est requis"] }, // Markdown
    coverImage: String, // chemin /uploads/blog/…
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    language: { type: String, enum: ["fr", "en"], default: "fr" },
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    publishedAt: Date,
    views: { type: Number, default: 0 },
    // Épinglé par la rédaction : « La sélection de la rédaction » du média.
    isFeatured: { type: Boolean, default: false },
    // Traduction anglaise (IDEA-026) — repli sur le contenu de base si absente.
    translations: {
      en: {
        title: { type: String, trim: true },
        excerpt: { type: String, trim: true },
        content: String,
        translatedAt: Date,
      },
    },
  },
  { timestamps: true }
);

articleSchema.index({ status: 1, publishedAt: -1 });

const Article = mongoose.model("Article", articleSchema);
export default Article;
