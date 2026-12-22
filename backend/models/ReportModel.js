import mongoose from "mongoose";

export const REPORT_TARGETS = ["article", "venue", "user", "review"];
export const REPORT_CATEGORIES = [
  "spam",
  "inappropriate",
  "false_info",
  "harassment",
  "other",
];

// Signalement générique (CLAUDE.md §5.7) : tout utilisateur connecté peut
// signaler un contenu ; la modération traite ou classe sans suite.
const reportSchema = new mongoose.Schema(
  {
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    targetType: { type: String, enum: REPORT_TARGETS, required: true },
    targetId: { type: mongoose.Schema.Types.ObjectId, required: true },
    targetLabel: String, // libellé figé au moment du signalement (titre, nom…)
    category: { type: String, enum: REPORT_CATEGORIES, required: true },
    message: { type: String, trim: true, maxlength: 1000 },
    status: {
      type: String,
      enum: ["pending", "processed", "dismissed"],
      default: "pending",
    },
    handledBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    handledAt: Date,
  },
  { timestamps: true }
);

reportSchema.index({ status: 1, createdAt: -1 });
// Un seul signalement en attente par utilisateur et par cible.
reportSchema.index(
  { reporter: 1, targetType: 1, targetId: 1 },
  { unique: true, partialFilterExpression: { status: "pending" } }
);

const Report = mongoose.model("Report", reportSchema);
export default Report;
