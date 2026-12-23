import mongoose from "mongoose";

// Concours de mix mensuel (DEC-050) : thème, soumissions par lien
// (SoundCloud/Mixcloud/YouTube — pas d'hébergement audio), vote communautaire.
const contestSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    theme: { type: String, required: true, trim: true, maxlength: 2000 }, // markdown
    monthKey: { type: String, required: true, unique: true }, // "2026-12"
    status: {
      type: String,
      enum: ["draft", "open", "voting", "closed"],
      default: "draft",
      index: true,
    },
    winner: { type: mongoose.Schema.Types.ObjectId, ref: "ContestEntry" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

const Contest = mongoose.model("Contest", contestSchema);
export default Contest;
