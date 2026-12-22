import mongoose from "mongoose";

// Les familles de ressources du cadrage §4.6.
export const RESOURCE_TYPES = [
  "remix_pack",
  "mashup",
  "bootleg",
  "acapella",
  "scratch_tool",
  "sample_pack",
  "riser",
  "record_pool",
  "promo",
];

// Annuaire Music Discovery (DEC-028) : liens vers des téléchargements
// officiellement proposés par les artistes et producteurs (CLAUDE.md §4.6).
const resourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Le titre est requis"], trim: true, maxlength: 160 },
    type: { type: String, enum: RESOURCE_TYPES, required: true },
    artist: { type: String, trim: true, maxlength: 120 }, // artiste/producteur
    url: {
      type: String,
      required: [true, "Le lien officiel est requis"],
      trim: true,
      match: [/^https?:\/\//, "URL invalide"],
    },
    description: { type: String, trim: true, maxlength: 600 },
    musicStyles: [{ type: String, trim: true }],
    isFree: { type: Boolean, default: true },
    status: { type: String, enum: ["draft", "published"], default: "published" },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

resourceSchema.index({ status: 1, type: 1, createdAt: -1 });

const Resource = mongoose.model("Resource", resourceSchema);
export default Resource;
