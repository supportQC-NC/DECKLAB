import mongoose from "mongoose";

// Participation au concours de mix (DEC-050) : lien externe + votes
// (un vote par utilisateur et par concours, modifiable).
const contestEntrySchema = new mongoose.Schema(
  {
    contest: { type: mongoose.Schema.Types.ObjectId, ref: "Contest", required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    mixUrl: {
      type: String,
      required: [true, "Le lien du mix est requis"],
      trim: true,
      match: [/^https?:\/\/\S+$/, "Lien invalide (http/https)"],
      maxlength: 500,
    },
    description: { type: String, trim: true, maxlength: 500 },
    votes: { type: Number, default: 0 },
  },
  { timestamps: true }
);

contestEntrySchema.index({ contest: 1, user: 1 }, { unique: true });

const ContestEntry = mongoose.model("ContestEntry", contestEntrySchema);
export default ContestEntry;
