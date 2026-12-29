import mongoose from "mongoose";

// Promo Studio (DEC-081) — relevé de followers d'un compte réseau à une date.
// Série temporelle : historique, courbes de progression et prédictions.
const socialSnapshotSchema = new mongoose.Schema(
  {
    account: { type: mongoose.Schema.Types.ObjectId, ref: "SocialAccount", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    followers: { type: Number, required: true, min: 0 },
    source: { type: String, enum: ["manual", "youtube"], default: "manual" },
    at: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

socialSnapshotSchema.index({ account: 1, at: -1 });
socialSnapshotSchema.index({ user: 1, at: -1 });

const SocialSnapshot = mongoose.model("SocialSnapshot", socialSnapshotSchema);
export default SocialSnapshot;
