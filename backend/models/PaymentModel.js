import mongoose from "mongoose";

// Paiement d'abonnement via MobuPay (DEC-027). Statuts alignés sur les
// événements MobuPay (payment.captured, failed, expired, cancelled…).
const paymentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    // "subscription" = abonnement 30 j ; "credits" = pack de recharge (DEC-037).
    type: { type: String, enum: ["subscription", "credits"], default: "subscription" },
    plan: { type: String, required: true }, // clé de l'offre, ou "credits_<n>"
    credits: Number, // nombre de crédits du pack (type credits)
    reference: { type: String, required: true, unique: true }, // DL-…
    amountXpf: { type: Number, required: true }, // montant facturé (XPF)
    priceEur: { type: Number, required: true }, // tarif affiché (EUR)
    mobupayPaymentId: String, // pay_…
    status: {
      type: String,
      enum: ["pending", "captured", "failed", "expired", "cancelled", "refunded"],
      default: "pending",
    },
    sandbox: { type: Boolean, default: true },
    lastEvent: Object, // dernier webhook reçu (trace)
  },
  { timestamps: true }
);

paymentSchema.index({ user: 1, createdAt: -1 });

const Payment = mongoose.model("Payment", paymentSchema);
export default Payment;
