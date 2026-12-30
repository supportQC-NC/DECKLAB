import mongoose from "mongoose";

// Candidature d'un DJ à une offre de prestation (DEC-026).
const applicationSchema = new mongoose.Schema(
  {
    gig: { type: mongoose.Schema.Types.ObjectId, ref: "Gig", required: true },
    dj: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    message: {
      type: String,
      required: [true, "Présentez-vous en quelques lignes"],
      trim: true,
      maxlength: 1500,
    },
    proposedRate: { type: Number, min: 0 }, // EUR, optionnel
    // Candidature de GROUPE (IDEA-043) : le crew postule ensemble.
    crew: { type: mongoose.Schema.Types.ObjectId, ref: "Crew" },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "withdrawn"],
      default: "pending",
    },
    handledAt: Date,
    // Fiche de soirée co-signée (IDEA-033) : après la date, chaque partie
    // confirme — co-signée quand les DEUX horodatages existent. Alimente
    // l'EPK du DJ (dates vérifiées) et la fiche du lieu.
    report: {
      djConfirmedAt: Date,
      proConfirmedAt: Date,
      highlights: { type: String, trim: true, maxlength: 600 }, // moments forts (DJ)
      tracklist: { type: String, trim: true, maxlength: 4000 }, // texte libre (DJ)
      attendance: { type: Number, min: 0 }, // affluence estimée (pro)
    },
  },
  { timestamps: true }
);

// Une seule candidature active par DJ et par offre.
applicationSchema.index(
  { gig: 1, dj: 1 },
  { unique: true, partialFilterExpression: { status: "pending" } }
);
applicationSchema.index({ dj: 1, createdAt: -1 });
// Index chauds (audit 2026-12-30) : comptages par offre et par DJ.
applicationSchema.index({ gig: 1, status: 1 });
applicationSchema.index({ dj: 1, status: 1 });

const Application = mongoose.model("Application", applicationSchema);
export default Application;
