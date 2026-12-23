import mongoose from "mongoose";
import crypto from "crypto";

// Session de soirée « Live Requests » (DEC-044) : le public rejoint par un
// code court (QR/lien), propose des titres et vote — SANS compte.
// Lettres sans ambiguïté (pas de O/0, I/1…) pour une saisie facile en soirée.
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

const partySchema = new mongoose.Schema(
  {
    host: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, trim: true, maxlength: 80, default: "Ma soirée" },
    code: { type: String, required: true, unique: true, uppercase: true },
    status: { type: String, enum: ["open", "closed"], default: "open", index: true },
    // Le DJ peut suspendre les nouvelles demandes sans fermer la session.
    requestsEnabled: { type: Boolean, default: true },
    expiresAt: { type: Date, required: true }, // purge auto (24 h)
  },
  { timestamps: true }
);

partySchema.statics.generateCode = () => {
  let code = "";
  const bytes = crypto.randomBytes(6);
  for (let i = 0; i < 6; i++) code += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  return code;
};

const Party = mongoose.model("Party", partySchema);
export default Party;
