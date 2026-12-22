import mongoose from "mongoose";

// Revendication de fiche (CLAUDE.md §7) : un compte pro demande le contrôle
// d'un établissement existant ; un admin approuve ou rejette.
const claimSchema = new mongoose.Schema(
  {
    venue: { type: mongoose.Schema.Types.ObjectId, ref: "Venue", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    message: {
      type: String,
      required: [true, "Expliquez votre lien avec l'établissement"],
      trim: true,
      maxlength: 1000,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    handledBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    handledAt: Date,
  },
  { timestamps: true }
);

// Une seule revendication en attente par utilisateur et par fiche.
claimSchema.index(
  { venue: 1, user: 1 },
  { unique: true, partialFilterExpression: { status: "pending" } }
);

const Claim = mongoose.model("Claim", claimSchema);
export default Claim;
