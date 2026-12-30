import mongoose from "mongoose";

// Participation au défi d'entraînement hebdo (§4.1, DEC-087) : une par
// utilisateur et par semaine ISO ("2026-W53").
const challengeCompletionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    week: { type: String, required: true }, // AAAA-Wnn
  },
  { timestamps: true }
);

challengeCompletionSchema.index({ user: 1, week: 1 }, { unique: true });
challengeCompletionSchema.index({ week: 1 });

const ChallengeCompletion = mongoose.model("ChallengeCompletion", challengeCompletionSchema);
export default ChallengeCompletion;
