import mongoose from "mongoose";

// Job de séparation de stems (DEC-031) : trace l'upload, l'avancement du
// traitement Demucs et les fichiers produits. Les fichiers sont servis
// uniquement via l'API (propriétaire du job) et expirent après 24 h.
const stemJobSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    originalName: { type: String, required: true, trim: true },
    // Chemin du fichier source uploadé (supprimé après traitement).
    inputPath: { type: String, required: true },
    // two = acapella/instrumental, four = voix/batterie/basse/autres.
    mode: { type: String, enum: ["two", "four"], default: "four" },
    status: {
      type: String,
      enum: ["queued", "processing", "done", "error"],
      default: "queued",
      index: true,
    },
    progress: { type: Number, default: 0, min: 0, max: 100 },
    error: { type: String },
    // Crédits débités au lancement (DEC-037) — remboursés si échec technique.
    creditCost: { type: Number, default: 0 },
    // Stems produits — fichiers sur disque : uploads/stems/<jobId>/<name>.mp3
    stems: [
      {
        _id: false,
        name: { type: String, required: true },
        size: { type: Number },
      },
    ],
    expiresAt: { type: Date, index: true },
  },
  { timestamps: true }
);

const StemJob = mongoose.model("StemJob", stemJobSchema);

export default StemJob;
