import mongoose from "mongoose";
import crypto from "crypto";

// Abonné newsletter (DEC-042) : inscription publique SANS compte DeckLab.
// Un jeton propre à chaque abonné sécurise le lien de désinscription.
const newsletterSubscriberSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, "L'adresse e-mail est requise"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Adresse e-mail invalide"],
    },
    token: { type: String, required: true, unique: true },
    locale: { type: String, enum: ["fr", "en"], default: "fr" },
    source: { type: String, default: "footer" }, // footer, inscription…
  },
  { timestamps: true }
);

newsletterSubscriberSchema.statics.generateToken = () =>
  crypto.randomBytes(24).toString("hex");

const NewsletterSubscriber = mongoose.model(
  "NewsletterSubscriber",
  newsletterSubscriberSchema
);
export default NewsletterSubscriber;
