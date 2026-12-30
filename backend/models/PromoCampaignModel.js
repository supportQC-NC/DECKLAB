import mongoose from "mongoose";

export const PROMO_ITEM_STATUSES = ["todo", "sent", "replied", "rejected", "signed"];

// Promo Studio (DEC-081) — campagne d'outreach d'un DJ : une sortie (single,
// EP, mix…) + une liste de cibles avec suivi de statut (mini-CRM).
const campaignItemSchema = new mongoose.Schema(
  {
    target: { type: mongoose.Schema.Types.ObjectId, ref: "PromoTarget", required: true },
    status: { type: String, enum: PROMO_ITEM_STATUSES, default: "todo" },
    // Dernier pitch généré par l'IA pour CETTE cible (objet + corps + relance).
    pitch: {
      subject: { type: String, trim: true, maxlength: 200 },
      subjectAlts: [{ type: String, trim: true, maxlength: 200 }], // variantes A/B
      body: { type: String, maxlength: 6000 },
      followUp: { type: String, maxlength: 3000 },
      language: { type: String, enum: ["fr", "en"], default: "fr" },
      generatedAt: Date,
    },
    sentAt: Date, // envoi via SMTP personnel (plafond quotidien)
    // Séquenceur de relances : notification J+10 envoyée une seule fois.
    followUpNotifiedAt: Date,
    followUpSentAt: Date, // relance envoyée (un clic, SMTP personnel)
    note: { type: String, trim: true, maxlength: 500 },
    // Historique horodaté de la relation (notes du DJ + événements auto).
    log: [
      {
        at: { type: Date, default: Date.now },
        text: { type: String, trim: true, maxlength: 300 },
      },
    ],
  },
  { _id: true }
);

const promoCampaignSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: [true, "Le nom est requis"], trim: true, maxlength: 120 },
    // Objectif de la campagne — l'IA adapte le pitch (DEC-081, itération 2) :
    // release = promouvoir un son ; booking = plaquette de booking (EPK) ;
    // press = presse/interview ; playlist = placement playlist.
    goal: {
      type: String,
      enum: ["release", "booking", "press", "playlist"],
      default: "release",
    },
    release: {
      title: { type: String, trim: true, maxlength: 160 },
      type: { type: String, enum: ["single", "ep", "album", "mix", "remix", "autre"], default: "single" },
      date: Date,
      links: { type: String, trim: true, maxlength: 600 }, // écoute privée/publique
      description: { type: String, trim: true, maxlength: 1500 },
    },
    items: [campaignItemSchema],
    // Smartlink public de la sortie (DEC-081, itération 6) : /r/<slug> —
    // une page unique avec tous les liens d'écoute, à partager partout.
    smartlink: {
      slug: { type: String, lowercase: true, trim: true },
      clicks: { type: Number, default: 0 },
    },
    isArchived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

promoCampaignSchema.index(
  { "smartlink.slug": 1 },
  { unique: true, partialFilterExpression: { "smartlink.slug": { $type: "string" } } }
);

promoCampaignSchema.index({ user: 1, isArchived: 1, updatedAt: -1 });
// Plafond quotidien d'envois : compter vite les items envoyés aujourd'hui.
promoCampaignSchema.index({ user: 1, "items.sentAt": -1 });

const PromoCampaign = mongoose.model("PromoCampaign", promoCampaignSchema);
export default PromoCampaign;
