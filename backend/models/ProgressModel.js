import mongoose from "mongoose";

// Suivi de progression Academy (CLAUDE.md §4.1) : leçons terminées par cours.
const progressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    completedLessons: [{ type: Number, min: 0 }], // index des leçons terminées
    // Relance de progression (DEC-042) : date du dernier e-mail envoyé.
    lastReminderAt: Date,
  },
  { timestamps: true }
);

progressSchema.index({ user: 1, course: 1 }, { unique: true });

const Progress = mongoose.model("Progress", progressSchema);
export default Progress;
