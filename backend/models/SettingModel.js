import mongoose from "mongoose";

// Paramètres généraux clé/valeur (DEC-016) : accueillera la configuration
// des offres, quotas et fonctionnalités (CLAUDE.md §9) au fil des phases.
const settingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[a-z0-9_.-]+$/, "Clé invalide (a-z, 0-9, _ . -)"],
    },
    value: { type: mongoose.Schema.Types.Mixed, required: true },
    description: String,
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

const Setting = mongoose.model("Setting", settingSchema);
export default Setting;
