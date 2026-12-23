import mongoose from "mongoose";

// Codes promo sur les abonnements (IDEA-023). Remise en pourcentage,
// plafonnée à 90 % pour qu'un paiement reste toujours émis.
const promoCodeSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, "Le code est requis"],
      unique: true,
      uppercase: true,
      trim: true,
      match: [/^[A-Z0-9_-]{3,24}$/, "Code invalide (3-24 caractères A-Z 0-9 _ -)"],
    },
    percentOff: { type: Number, required: true, min: 1, max: 90 },
    maxUses: { type: Number, default: 0, min: 0 }, // 0 = illimité
    uses: { type: Number, default: 0, min: 0 },
    validUntil: Date, // vide = sans limite
    plans: { type: [String], default: [] }, // clés d'offres ; vide = toutes
    isActive: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

// Un code est utilisable s'il est actif, non expiré et sous son plafond.
promoCodeSchema.methods.isUsableFor = function (planKey) {
  if (!this.isActive) return false;
  if (this.validUntil && this.validUntil < new Date()) return false;
  if (this.maxUses > 0 && this.uses >= this.maxUses) return false;
  if (this.plans.length > 0 && !this.plans.includes(planKey)) return false;
  return true;
};

const PromoCode = mongoose.model("PromoCode", promoCodeSchema);
export default PromoCode;
