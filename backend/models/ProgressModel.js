import mongoose from "mongoose";

// Suivi de progression Academy (CLAUDE.md §4.1) : leçons terminées par cours.
const progressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    completedLessons: [{ type: Number, min: 0 }], // index des leçons terminées
    // Relance de progression (DEC-042) : date du dernier e-mail envoyé.
    lastReminderAt: Date,
    // Reprise de lecture vidéo (IDEA-025) : secondes par index de leçon.
    videoPositions: { type: Map, of: Number, default: {} },
    // Notes personnelles de l'élève par leçon (IDEA-046) — privées.
    notes: { type: Map, of: String, default: {} },
    // Certificat (IDEA-025) : identifiant public vérifiable, créé à la
    // première demande une fois TOUTES les leçons validées.
    certificateId: String,
    certifiedAt: Date,
  },
  { timestamps: true }
);

progressSchema.index({ user: 1, course: 1 }, { unique: true });

const Progress = mongoose.model("Progress", progressSchema);
export default Progress;
