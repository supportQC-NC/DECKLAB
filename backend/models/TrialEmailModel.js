import crypto from "crypto";
import mongoose from "mongoose";

// Registre DURABLE des essais gratuits (refonte accueil) : un essai par
// ADRESSE E-MAIL, à vie — survit à la suppression du compte (seul un hachage
// de l'e-mail normalisé est conservé, pas l'adresse en clair → RGPD-friendly).
const trialEmailSchema = new mongoose.Schema(
  {
    emailHash: { type: String, required: true, unique: true },
    usedAt: { type: Date, default: Date.now },
    plan: String,
    days: Number,
  },
  { timestamps: true }
);

// Normalisation anti-contournement : minuscules, espaces retirés, alias
// « +tag » supprimé (ex. moi+test@mail.com → moi@mail.com).
export const normalizeTrialEmail = (email) => {
  const [local = "", domain = ""] = String(email).trim().toLowerCase().split("@");
  return `${local.split("+")[0]}@${domain}`;
};

export const hashTrialEmail = (email) =>
  crypto.createHash("sha256").update(normalizeTrialEmail(email)).digest("hex");

const TrialEmail = mongoose.model("TrialEmail", trialEmailSchema);
export default TrialEmail;
