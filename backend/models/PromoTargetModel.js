import mongoose from "mongoose";

export const PROMO_TARGET_TYPES = [
  "label",
  "media",
  "radio",
  "blog",
  "curator",
  "platform",
  "venue", // établissements/clubs — plaquettes de booking
  "agency", // agences de booking
];

// Promo Studio (DEC-081) — annuaire des cibles d'outreach : labels, médias,
// radios, blogs, curateurs, plateformes de démo. Géré par les admins.
// Contacts PROFESSIONNELS PUBLICS uniquement, droit de retrait (DEC-081).
const promoTargetSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Le nom est requis"], trim: true, maxlength: 120 },
    type: { type: String, enum: PROMO_TARGET_TYPES, required: true },
    styles: [{ type: String, trim: true }], // styles musicaux acceptés
    country: { type: String, trim: true, maxlength: 60 },
    website: { type: String, trim: true, maxlength: 300, match: [/^https?:\/\//, "URL invalide"] },
    // L'un OU l'autre : e-mail pro public, ou page officielle d'envoi de démos.
    contactEmail: { type: String, trim: true, lowercase: true, maxlength: 160 },
    submitUrl: { type: String, trim: true, maxlength: 300 },
    notes: { type: String, trim: true, maxlength: 500 }, // consignes (format, délais…)
    isActive: { type: Boolean, default: true },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    // null/absent = annuaire GLOBAL (admin) ; défini = cible PRIVÉE de cet
    // utilisateur — visible par lui et l'administration uniquement.
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

promoTargetSchema.index({ isActive: 1, type: 1, name: 1 });
promoTargetSchema.index({ owner: 1, name: 1 });

const PromoTarget = mongoose.model("PromoTarget", promoTargetSchema);
export default PromoTarget;
