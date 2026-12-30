import mongoose from "mongoose";

// Les 7 catégories du cadrage (CLAUDE.md §4.7).
export const EQUIPMENT_CATEGORIES = [
  "controller", // contrôleurs DJ
  "turntable", // platines
  "mixer", // tables de mixage
  "speakers", // enceintes
  "software", // logiciels DJ
  "computer", // ordinateurs
  "accessory", // accessoires
];

// Fiche matériel DJ (DEC-084, CLAUDE.md §4.7) : base de données publique —
// specs, guides, liens officiels. Fondation de l'affiliation matériel (§9).
const equipmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Le nom est requis"], trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    brand: { type: String, required: [true, "La marque est requise"], trim: true, maxlength: 60 },
    category: { type: String, enum: EQUIPMENT_CATEGORIES, required: true },
    description: { type: String, trim: true, maxlength: 4000 }, // markdown autorisé
    specs: [
      {
        _id: false,
        label: { type: String, trim: true, maxlength: 80 },
        value: { type: String, trim: true, maxlength: 200 },
      },
    ],
    photo: String, // /uploads/equipment/… ou URL presse officielle
    officialUrl: { type: String, trim: true, maxlength: 300 }, // page produit constructeur
    docUrl: { type: String, trim: true, maxlength: 300 }, // manuel / documentation officielle
    priceEur: { type: Number, min: 0 }, // prix indicatif constaté (jamais contractuel)
    level: { type: String, enum: ["beginner", "intermediate", "pro"], default: "intermediate" },
    published: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    // Agrégats des avis communautaires (DEC-086) — recalculés à chaque dépôt.
    ratingStats: {
      count: { type: Number, default: 0 },
      avg: { type: Number, min: 1, max: 5 },
    },
  },
  { timestamps: true }
);

equipmentSchema.index({ name: "text", brand: "text" });
equipmentSchema.index({ category: 1, published: 1, brand: 1 });

const Equipment = mongoose.model("Equipment", equipmentSchema);
export default Equipment;
