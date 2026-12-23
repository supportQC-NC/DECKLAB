import mongoose from "mongoose";

// Demande du public dans une session Live Requests (DEC-044).
// Anonyme : un jeton client (localStorage) déduplique les votes, sans compte.
const partyRequestSchema = new mongoose.Schema(
  {
    party: { type: mongoose.Schema.Types.ObjectId, ref: "Party", required: true, index: true },
    title: { type: String, required: [true, "Le titre est requis"], trim: true, maxlength: 120 },
    artist: { type: String, trim: true, maxlength: 80 },
    clientToken: { type: String, required: true }, // auteur (anti-spam léger)
    votes: { type: Number, default: 1 },
    voterTokens: { type: [String], default: [] },
    status: {
      type: String,
      enum: ["pending", "played", "rejected"],
      default: "pending",
      index: true,
    },
  },
  { timestamps: true }
);

partyRequestSchema.index({ party: 1, votes: -1, createdAt: 1 });

const PartyRequest = mongoose.model("PartyRequest", partyRequestSchema);
export default PartyRequest;
