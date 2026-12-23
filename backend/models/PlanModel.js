import mongoose from "mongoose";

// Offres de base (créées au seed) — protégées contre la suppression car la
// logique de quotas/essai y fait référence. Des offres personnalisées peuvent
// être ajoutées librement depuis l'administration.
export const PLAN_KEYS = ["free", "academy", "dj_plus", "dj_pro", "venue_free", "venue_premium"];

// Offres d'abonnement (CLAUDE.md §9) : noms, accroches, fonctionnalités et
// tarifs configurables depuis l'administration ; création d'offres possible.
const planSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9_]{2,40}$/, "Clé d'offre invalide (minuscules, chiffres, _)"],
    },
    audience: { type: String, enum: ["dj", "venue"], required: true },
    nameFr: { type: String, required: true, trim: true },
    nameEn: { type: String, required: true, trim: true },
    taglineFr: { type: String, trim: true },
    taglineEn: { type: String, trim: true },
    featuresFr: [{ type: String, trim: true }],
    featuresEn: [{ type: String, trim: true }],
    // Tarif de lancement en EUR/mois (DEC-025) — null = gratuit ou sur devis.
    priceMonthly: { type: Number, min: 0, default: null },
    // Paiement à l'année : nombre de mois offerts (prix annuel = mensuel × (12 − n)).
    yearlyFreeMonths: { type: Number, min: 0, max: 3, default: 2 },
    quotas: { type: Object, default: {} }, // extensible (quotas IA, nb d'offres…)
    isEnabled: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false }, // mise en avant sur la homepage
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const Plan = mongoose.model("Plan", planSchema);
export default Plan;
