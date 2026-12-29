import mongoose from "mongoose";

export const SOCIAL_PLATFORMS = [
  "instagram",
  "tiktok",
  "youtube",
  "soundcloud",
  "facebook",
  "x",
  "twitch",
];

// Promo Studio (DEC-081) — compte réseau suivi par un DJ.
// Les relevés de followers vivent dans SocialSnapshot (série temporelle).
const socialAccountSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    platform: { type: String, enum: SOCIAL_PLATFORMS, required: true },
    handle: { type: String, required: [true, "Le pseudo est requis"], trim: true, maxlength: 100 },
    // YouTube uniquement : id de chaîne (UC…) pour le relevé automatique
    // via l'API officielle YouTube Data (phase 1, DEC-081).
    youtubeChannelId: { type: String, trim: true, maxlength: 60 },
    // Objectif chiffré : « X followers pour telle date » — verdict de
    // trajectoire calculé depuis la tendance (DEC-081, itération 3).
    goal: {
      followers: { type: Number, min: 1 },
      byDate: Date,
    },
  },
  { timestamps: true }
);

socialAccountSchema.index({ user: 1, platform: 1, handle: 1 }, { unique: true });

const SocialAccount = mongoose.model("SocialAccount", socialAccountSchema);
export default SocialAccount;
