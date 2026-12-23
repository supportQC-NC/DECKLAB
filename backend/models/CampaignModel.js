import mongoose from "mongoose";

// Campagne de newsletter (DEC-052) : historisée pour la traçabilité
// (qui a envoyé quoi, à combien d'abonnés, quand).
const campaignSchema = new mongoose.Schema(
  {
    subject: { type: String, required: true, trim: true, maxlength: 150 },
    html: { type: String, required: true }, // contenu complet (gabarit inclus)
    recipients: { type: Number, default: 0 }, // destinataires au lancement
    sent: { type: Number, default: 0 }, // envois réussis
    status: {
      type: String,
      enum: ["sending", "done", "failed"],
      default: "sending",
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    finishedAt: Date,
  },
  { timestamps: true }
);

const Campaign = mongoose.model("Campaign", campaignSchema);
export default Campaign;
