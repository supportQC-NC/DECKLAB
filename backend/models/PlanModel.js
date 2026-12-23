import mongoose from "mongoose";

export const PLAN_KEYS = ["free", "academy", "dj_plus", "dj_pro", "venue_free", "venue_premium"];

// Offres d'abonnement (CLAUDE.md §9) : noms, accroches et fonctionnalités
// bilingues configurables depuis l'administration. Pas de tarif : non défini.
const planSchema = new mongoose.Schema(
  {
    key: { type: String, enum: PLAN_KEYS, required: true, unique: true },
    audience: { type: String, enum: ["dj", "venue"], required: true },
    nameFr: { type: String, required: true, trim: true },
    nameEn: { type: String, required: true, trim: true },
    taglineFr: { type: String, trim: true },
    taglineEn: { type: String, trim: true },
    featuresFr: [{ type: String, trim: true }],
    featuresEn: [{ type: String, trim: true }],
    // Tarif de lancement en EUR/mois (DEC-025) — null = gratuit ou sur devis.
    priceMonthly: { type: Number, min: 0, default: null },
    quotas: { type: Object, default: {} }, // extensible (quotas IA, nb d'offres…)
    isEnabled: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false }, // mise en avant sur la homepage
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const Plan = mongoose.model("Plan", planSchema);
export default Plan;
