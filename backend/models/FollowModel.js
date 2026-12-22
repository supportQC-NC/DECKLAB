import mongoose from "mongoose";

// Suivi d'un artiste/producteur (Discovery v2 — DEC-028).
const followSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    artist: { type: String, required: true, trim: true, lowercase: true, maxlength: 120 },
  },
  { timestamps: true }
);

followSchema.index({ user: 1, artist: 1 }, { unique: true });
followSchema.index({ artist: 1 });

const Follow = mongoose.model("Follow", followSchema);
export default Follow;
