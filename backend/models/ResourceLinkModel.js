import mongoose from "mongoose";

// Module Ressources (DEC-078) — bibliothèque de liens de référence réservée
// aux abonnés : tutos (Rekordbox, scratch…), guides, sites de musique et de
// mashups. Les abonnés proposent, les admins valident avant publication.
// Distinct de ResourceModel (annuaire Music Discovery, gratuit, §4.6).
const resourceLinkSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Le titre est requis"], trim: true, maxlength: 160 },
    url: {
      type: String,
      required: [true, "Le lien est requis"],
      trim: true,
      maxlength: 500,
      match: [/^https?:\/\//, "URL invalide"],
    },
    description: { type: String, trim: true, maxlength: 600 },
    theme: { type: mongoose.Schema.Types.ObjectId, ref: "ResourceTag", required: [true, "Le thème est requis"] },
    badges: [{ type: mongoose.Schema.Types.ObjectId, ref: "ResourceTag" }],
    // pending = proposition en attente de validation admin (CLAUDE.md §13 :
    // rien ne se publie sans contrôle) ; rejected conservé pour l'historique.
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    proposedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    moderatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    moderatedAt: Date,
    rejectReason: { type: String, trim: true, maxlength: 300 },
    clicks: { type: Number, default: 0 }, // compteur de visites (tri « populaires »)
    // Favoris des abonnés (« Ma sélection ») — toggle $addToSet/$pull.
    favoritedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    // Compteur dénormalisé (maintenu au toggle) — permet le tri « favoris ».
    favoritesCount: { type: Number, default: 0 },
    // Signalements « lien mort » — vidés quand l'admin corrige l'URL.
    brokenBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    // ⭐ Ressource de la semaine (une seule à la fois, choisie par l'admin).
    isPick: { type: Boolean, default: false },
    // Dernière vérification automatique du lien (cron hebdomadaire).
    lastCheck: {
      at: Date,
      ok: Boolean,
      httpStatus: Number,
    },
  },
  { timestamps: true }
);

resourceLinkSchema.index({ status: 1, theme: 1, createdAt: -1 });
resourceLinkSchema.index({ proposedBy: 1, status: 1 });
resourceLinkSchema.index({ favoritedBy: 1, status: 1 });
// Une même URL ne peut être publiée qu'une seule fois (les doublons restent
// possibles en pending : l'admin tranche à la validation).
resourceLinkSchema.index(
  { url: 1 },
  { unique: true, partialFilterExpression: { status: "approved" } }
);

const ResourceLink = mongoose.model("ResourceLink", resourceLinkSchema);
export default ResourceLink;
