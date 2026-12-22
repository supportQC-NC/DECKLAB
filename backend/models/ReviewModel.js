import mongoose from "mongoose";

// Statuts d'expérience de paiement (CLAUDE.md §5.6).
export const PAYMENT_STATUSES = [
  "as_agreed", // payé comme convenu
  "late", // payé avec retard
  "partial", // paiement partiel à la date de l'avis
  "unpaid", // restant dû à la date de l'avis
  "dispute", // litige en cours
  "not_specified",
];

// Critères détaillés optionnels (CLAUDE.md §5.5) — la note globale obligatoire
// porte le critère « expérience générale ».
export const REVIEW_CRITERIA = [
  "welcome", // qualité de l'accueil
  "commitments", // respect des engagements
  "gear", // qualité du matériel
  "sound", // qualité de la sonorisation
  "organization", // organisation
  "safety", // sécurité
  "communication", // communication
  "conditions", // conditions de travail
  "contract", // respect du contrat
  "fee", // respect du cachet convenu
  "paymentDelay", // respect des délais de paiement
];

const ratingField = { type: Number, min: 1, max: 5 };

// Avis professionnel d'un DJ sur un établissement (DEC-034, CLAUDE.md §5.5-5.7).
// Un avis par DJ et par établissement, modifiable (historique conservé).
// Le justificatif éventuel est PRIVÉ : jamais exposé dans les réponses publiques.
const reviewSchema = new mongoose.Schema(
  {
    venue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Venue",
      required: true,
      index: true,
    },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    gigDate: { type: Date, required: [true, "La date de la prestation est requise"] },
    rating: { ...ratingField, required: [true, "La note globale est requise"] },
    criteria: {
      welcome: ratingField,
      commitments: ratingField,
      gear: ratingField,
      sound: ratingField,
      organization: ratingField,
      safety: ratingField,
      communication: ratingField,
      conditions: ratingField,
      contract: ratingField,
      fee: ratingField,
      paymentDelay: ratingField,
    },
    comment: {
      type: String,
      required: [true, "Décrivez votre expérience (30 caractères minimum)"],
      trim: true,
      minlength: 30,
      maxlength: 2000,
    },

    // Suivi de paiement (§5.6) — aucun montant n'est stocké ni publié.
    payment: {
      status: { type: String, enum: PAYMENT_STATUSES, default: "not_specified" },
      agreedDelayDays: { type: Number, min: 0, max: 365 },
      paidAt: Date,
    },
    // Justificatif confidentiel (contrat, échanges…) : chemin privé, visible
    // uniquement de la modération (jamais servi statiquement).
    proofFile: { type: String },

    // Vérification : candidature acceptée via DeckLab sur une offre du lieu.
    verified: { type: Boolean, default: false },
    application: { type: mongoose.Schema.Types.ObjectId, ref: "Application" },

    // Gouvernance (§5.7).
    status: { type: String, enum: ["published", "removed"], default: "published" },
    removedReason: { type: String, trim: true, maxlength: 500 },
    removedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

    // Droit de réponse de l'établissement (compte pro revendicataire).
    venueReply: {
      text: { type: String, trim: true, maxlength: 2000 },
      author: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      updatedAt: Date,
    },

    // Historique des modifications (§5.7) — instantanés avant chaque édition.
    editHistory: [
      {
        _id: false,
        editedAt: { type: Date, default: Date.now },
        rating: Number,
        comment: String,
        paymentStatus: String,
      },
    ],
  },
  { timestamps: true }
);

// Un seul avis par DJ et par établissement (mise à jour plutôt que doublon).
reviewSchema.index({ venue: 1, author: 1 }, { unique: true });
reviewSchema.index({ status: 1, createdAt: -1 });

const Review = mongoose.model("Review", reviewSchema);
export default Review;
