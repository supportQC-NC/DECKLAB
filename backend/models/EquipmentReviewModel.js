import mongoose from "mongoose";

// Avis communautaire sur une fiche matériel (§4.7, DEC-086) : un avis par
// utilisateur et par machine, modifiable. Modération admin (retrait motivé).
const equipmentReviewSchema = new mongoose.Schema(
  {
    equipment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Equipment",
      required: true,
      index: true,
    },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    rating: { type: Number, min: 1, max: 5, required: [true, "La note est requise"] },
    comment: {
      type: String,
      required: [true, "Décrivez votre expérience (20 caractères minimum)"],
      trim: true,
      minlength: 20,
      maxlength: 1000,
    },
    // L'utilisateur possède-t-il réellement la machine ? (déclaratif, affiché)
    owned: { type: Boolean, default: false },
    status: { type: String, enum: ["published", "removed"], default: "published" },
    removedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    removedReason: { type: String, trim: true, maxlength: 300 },
  },
  { timestamps: true }
);

equipmentReviewSchema.index({ equipment: 1, author: 1 }, { unique: true });

const EquipmentReview = mongoose.model("EquipmentReview", equipmentReviewSchema);
export default EquipmentReview;
