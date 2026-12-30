import mongoose from "mongoose";

export const GIG_LEVELS = ["beginner", "confirmed", "pro"];

// Offre de prestation DJ (DEC-026, CLAUDE.md §6) publiée par un établissement.
const gigSchema = new mongoose.Schema(
  {
    venue: { type: mongoose.Schema.Types.ObjectId, ref: "Venue", required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: [true, "Le titre est requis"], trim: true, maxlength: 140 },
    date: { type: Date, required: [true, "La date est requise"] },
    startTime: { type: String, trim: true }, // "22:00"
    durationHours: { type: Number, min: 1, max: 24 },
    musicStyles: [{ type: String, trim: true }],
    level: { type: String, enum: GIG_LEVELS, default: "confirmed" },
    budget: { type: Number, min: 0 }, // EUR indicatif
    gearProvided: { type: String, trim: true, maxlength: 500 },
    transport: { type: String, trim: true, maxlength: 300 },
    accommodation: { type: String, trim: true, maxlength: 300 },
    description: { type: String, trim: true, maxlength: 2000 },
    status: { type: String, enum: ["open", "closed"], default: "open" },
    // SOS DJ (IDEA-032) : remplacement de dernière minute — alerte immédiate
    // aux DJs publics de la ville.
    isSos: { type: Boolean, default: false },
    // Open decks (IDEA-037) : scène ouverte NON rémunérée, clairement signalée.
    isOpenDecks: { type: Boolean, default: false },
  },
  { timestamps: true }
);

gigSchema.index({ status: 1, date: 1 });
// Index chauds (audit 2026-12-30) : avis par lieu, agenda pro, compteur SOS.
gigSchema.index({ venue: 1, status: 1 });
gigSchema.index({ createdBy: 1, date: -1 });
gigSchema.index({ isSos: 1, status: 1 });

const Gig = mongoose.model("Gig", gigSchema);
export default Gig;
