import mongoose from "mongoose";

// Annonce de matériel DJ d'occasion entre membres (IDEA-045).
// DeckLab met en relation (messagerie) mais NE GÈRE PAS le paiement.
export const LISTING_CATEGORIES = [
  "decks",
  "mixer",
  "controller",
  "speakers",
  "headphones",
  "lighting",
  "vinyl",
  "accessories",
  "other",
];

export const LISTING_CONDITIONS = ["new", "like_new", "good", "fair"];

const listingSchema = new mongoose.Schema(
  {
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: [true, "Le titre est requis"], trim: true, maxlength: 120 },
    description: { type: String, required: [true, "La description est requise"], trim: true, maxlength: 2000 },
    priceEur: { type: Number, required: [true, "Le prix est requis"], min: 0, max: 100000 },
    category: { type: String, enum: LISTING_CATEGORIES, required: true },
    condition: { type: String, enum: LISTING_CONDITIONS, required: true },
    city: { type: String, trim: true, maxlength: 80 },
    country: { type: String, trim: true, maxlength: 80 },
    photos: {
      type: [String], // /uploads/market/…
      default: [],
      validate: { validator: (v) => v.length <= 4, message: "4 photos maximum" },
    },
    status: { type: String, enum: ["active", "sold"], default: "active", index: true },
  },
  { timestamps: true }
);

listingSchema.index({ title: "text", description: "text" });
listingSchema.index({ status: 1, category: 1, createdAt: -1 });

const Listing = mongoose.model("Listing", listingSchema);
export default Listing;
