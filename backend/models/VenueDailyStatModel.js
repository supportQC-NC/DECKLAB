import mongoose from "mongoose";

// Statistiques quotidiennes d'une fiche établissement (DEC-040) :
// vues de la fiche publique, agrégées par jour. Données de pilotage pour
// l'espace pro (et socle des statistiques de campagnes, CLAUDE.md §8).
const venueDailyStatSchema = new mongoose.Schema(
  {
    venue: { type: mongoose.Schema.Types.ObjectId, ref: "Venue", required: true },
    date: { type: String, required: true }, // "AAAA-MM-JJ" (UTC)
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

venueDailyStatSchema.index({ venue: 1, date: 1 }, { unique: true });

const VenueDailyStat = mongoose.model("VenueDailyStat", venueDailyStatSchema);
export default VenueDailyStat;
