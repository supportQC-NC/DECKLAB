import mongoose from "mongoose";

export const COURSE_LEVELS = ["beginner", "intermediate", "advanced"];

// Formation DJ Academy (DEC-024/025) : leçons ordonnées, QCM à déblocage.
const quizQuestionSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true, maxlength: 400 },
    options: {
      type: [String],
      validate: {
        validator: (v) => Array.isArray(v) && v.length >= 2 && v.length <= 6,
        message: "2 à 6 choix par question",
      },
    },
    correctIndex: { type: Number, required: true, min: 0 },
    explanation: { type: String, trim: true, maxlength: 600 },
  },
  { _id: false }
);

const lessonSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    duration: { type: Number, min: 1, default: 10 }, // minutes estimées
    content: { type: String, required: true }, // Markdown
    quiz: { type: [quizQuestionSchema], default: [] }, // réussite = déblocage (DEC-025)
  },
  { _id: false }
);

const courseSchema = new mongoose.Schema(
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
    // « Ce que tu sauras faire » (DEC-035) — liste affichée sur la fiche cours.
    outcomes: {
      type: [{ type: String, trim: true, maxlength: 160 }],
      default: [],
      validate: {
        validator: (v) => !v || v.length <= 10,
        message: "10 acquis maximum",
      },
    },
    level: { type: String, enum: COURSE_LEVELS, default: "beginner" },
    language: { type: String, enum: ["fr", "en"], default: "fr" },
    coverImage: String,
    lessons: {
      type: [lessonSchema],
      validate: {
        validator: (v) => Array.isArray(v) && v.length > 0,
        message: "Au moins une leçon est requise",
      },
    },
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    publishedAt: Date,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

courseSchema.index({ status: 1, level: 1 });

const Course = mongoose.model("Course", courseSchema);
export default Course;
