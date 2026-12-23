import mongoose from "mongoose";

// Crew : collectif de DJs (IDEA-043). Création réservée aux comptes payants,
// adhésion libre sur invitation acceptée par le propriétaire du crew.
const crewSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Le nom est requis"],
      unique: true,
      trim: true,
      maxlength: 60,
    },
    bio: { type: String, trim: true, maxlength: 600 },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    members: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
      default: [],
      validate: { validator: (v) => v.length <= 10, message: "10 membres maximum" },
    },
    // Demandes d'adhésion en attente (acceptées par le propriétaire).
    pending: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], default: [] },
  },
  { timestamps: true }
);

const Crew = mongoose.model("Crew", crewSchema);
export default Crew;
