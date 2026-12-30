import mongoose from "mongoose";

// Les 14 types d'établissements du cadrage (CLAUDE.md §5.1).
export const VENUE_TYPES = [
  "nightclub",
  "club",
  "bar",
  "beach_club",
  "restaurant",
  "rooftop",
  "hotel",
  "resort",
  "festival",
  "concert_hall",
  "event_organizer",
  "booking_agency",
  "casino",
  "private_venue",
];

export const VERIFICATION_STATUSES = ["unverified", "pending", "verified"];

// Fiche établissement (CLAUDE.md §5.3) — architecture géospatiale MongoDB
// (GeoJSON Point + index 2dsphere), fondation du module DJ Map.
const venueSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Le nom est requis"], trim: true, maxlength: 120 },
    type: { type: String, enum: VENUE_TYPES, required: [true, "Le type est requis"] },
    description: { type: String, trim: true, maxlength: 2000 },

    // Localisation
    address: { type: String, trim: true },
    city: { type: String, required: [true, "La ville est requise"], trim: true },
    country: { type: String, required: [true, "Le pays est requis"], trim: true },
    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: [true, "Les coordonnées sont requises"],
        validate: {
          validator: (v) =>
            Array.isArray(v) &&
            v.length === 2 &&
            v[0] >= -180 &&
            v[0] <= 180 &&
            v[1] >= -90 &&
            v[1] <= 90,
          message: "Coordonnées invalides ([longitude, latitude])",
        },
      },
    },

    // Présentation
    coverPhoto: String, // /uploads/venues/…
    website: { type: String, trim: true },
    socials: { type: String, trim: true }, // liens réseaux, séparés par des virgules
    contactEmail: { type: String, trim: true, lowercase: true },
    contactPhone: { type: String, trim: true },
    capacity: { type: Number, min: 0 },

    // Infos DJ
    musicStyles: [{ type: String, trim: true }],
    djGear: { type: String, trim: true }, // matériel DJ disponible
    soundSystem: { type: String, trim: true },
    hiringActive: { type: Boolean, default: false }, // recherche activement des DJs

    // Agrégats des avis professionnels (DEC-034) — recalculés par reviewService.
    reviewStats: {
      count: { type: Number, default: 0 },
      avg: { type: Number, min: 1, max: 5 },
      paymentCount: { type: Number, default: 0 },
      paymentOkPct: { type: Number, min: 0, max: 100 },
    },

    // Gouvernance
    verificationStatus: {
      type: String,
      enum: VERIFICATION_STATUSES,
      default: "unverified",
    },
    isPublished: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    claimedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // pro contrôlant la fiche
    // Co-gestionnaires invités par le propriétaire (DEC-083, §7) : comptes pro
    // supplémentaires habilités à modifier la fiche (5 max).
    managers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    // Provenance (IDEA-027) : import de source ouverte autorisée (attribution
    // obligatoire — ODbL pour OpenStreetMap) ou proposition communautaire.
    source: { type: String, enum: ["manual", "osm", "community"], default: "manual" },
    sourceId: String, // ex. "node/123456" — évite les doublons de ré-import
  },
  { timestamps: true }
);

venueSchema.index({ location: "2dsphere" });
venueSchema.index({ name: "text", city: "text" });
venueSchema.index({ sourceId: 1 }, { sparse: true });

const Venue = mongoose.model("Venue", venueSchema);
export default Venue;
