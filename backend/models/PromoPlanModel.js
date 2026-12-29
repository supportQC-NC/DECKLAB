import mongoose from "mongoose";

// Promo Studio (DEC-081) — plan de communication réseaux généré par l'IA :
// calendrier éditorial multi-réseaux pour accompagner une sortie/un objectif.
const promoPlanSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, trim: true, maxlength: 160 },
    networks: [{ type: String, trim: true }],
    weeks: { type: Number, min: 1, max: 12, default: 4 },
    context: { type: String, trim: true, maxlength: 1000 }, // sortie/objectif décrit
    // Contenu structuré renvoyé par l'IA (overview, semaines/posts, tips).
    content: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true }
);

promoPlanSchema.index({ user: 1, createdAt: -1 });

const PromoPlan = mongoose.model("PromoPlan", promoPlanSchema);
export default PromoPlan;
