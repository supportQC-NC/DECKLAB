import mongoose from "mongoose";

// Promo Studio (DEC-081, itération 3) — modèles de pitch réutilisables :
// un pitch qui a fonctionné devient une base pour les campagnes suivantes.
const promoTemplateSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: [true, "Le nom est requis"], trim: true, maxlength: 80 },
    subject: { type: String, trim: true, maxlength: 200 },
    body: { type: String, maxlength: 6000 },
    followUp: { type: String, maxlength: 3000 },
  },
  { timestamps: true }
);

promoTemplateSchema.index({ user: 1, createdAt: -1 });

const PromoTemplate = mongoose.model("PromoTemplate", promoTemplateSchema);
export default PromoTemplate;
