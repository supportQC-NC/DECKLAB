import mongoose from "mongoose";

// Parcours guidé (IDEA-025) : suite ordonnée de cours vers un objectif
// (« De zéro à premier set », « Spécialisation scratch »…).
const learningPathSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Le titre est requis"], trim: true, maxlength: 160 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9-]+$/, "Slug invalide (a-z, 0-9, tirets)"],
    },
    description: { type: String, trim: true, maxlength: 600 },
    level: { type: String, enum: ["beginner", "intermediate", "advanced"], default: "beginner" },
    courses: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "Course" }],
      validate: {
        validator: (v) => Array.isArray(v) && v.length >= 1 && v.length <= 12,
        message: "1 à 12 cours par parcours",
      },
    },
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

const LearningPath = mongoose.model("LearningPath", learningPathSchema);
export default LearningPath;
