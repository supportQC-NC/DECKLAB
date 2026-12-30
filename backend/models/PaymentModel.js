import mongoose from "mongoose";

// Paiement d'abonnement via MobuPay (DEC-027). Statuts alignés sur les
// événements MobuPay (payment.captured, failed, expired, cancelled…).
const paymentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    // "subscription" = abonnement 30 j ; "credits" = pack de recharge (DEC-037) ;
    // "sponsor" = campagne sponsorisée d'un établissement (DEC-083).
    type: { type: String, enum: ["subscription", "credits", "sponsor"], default: "subscription" },
    plan: { type: String, required: true }, // clé de l'offre, ou "credits_<n>"
    // Période facturée : mensuelle (30 j) ou annuelle (365 j, mois offerts).
    billing: { type: String, enum: ["monthly", "yearly"], default: "monthly" },
    credits: Number, // nombre de crédits du pack (type credits)
    reference: { type: String, required: true, unique: true }, // DL-…
    amountXpf: { type: Number, required: true }, // montant facturé (XPF)
    priceEur: { type: Number, required: true }, // tarif affiché (EUR)
    mobupayPaymentId: String, // pay_…
    // Facturation (IDEA-023) : numéro séquentiel attribué à l'encaissement.
    invoiceNumber: String, // FA-AAAA-00001
    promoCode: String, // code promo appliqué (le cas échéant)
    discountEur: Number, // remise appliquée en EUR
    prorationEur: Number, // remise prorata d'un changement d'offre (IDEA-049)
    referralDiscount: Boolean, // remise filleul de parrainage appliquée (IDEA-048)
    abandonReminded: Boolean, // e-mail « paiement abandonné » envoyé (IDEA-050)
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
// Balayage des paiements abandonnés (subscriptionService, toutes les 6 h).
paymentSchema.index({ type: 1, status: 1, createdAt: -1 });

const Payment = mongoose.model("Payment", paymentSchema);
export default Payment;
