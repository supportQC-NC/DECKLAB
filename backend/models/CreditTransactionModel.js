import mongoose from "mongoose";

// Journal des mouvements de crédits IA (DEC-037) : chaque octroi, achat,
// dépense et remboursement est tracé — transparence et anti-litige.
const creditTransactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: {
      type: String,
      enum: ["grant_monthly", "purchase", "spend", "refund"],
      required: true,
    },
    action: String, // setbuilder | stems | mixreport | …
    amount: { type: Number, required: true }, // positif = crédit, négatif = débit
    balanceMonthly: Number, // soldes APRÈS l'opération
    balancePurchased: Number,
    reference: String, // référence de paiement pour les achats
    note: String,
  },
  { timestamps: true }
);

creditTransactionSchema.index({ user: 1, createdAt: -1 });

const CreditTransaction = mongoose.model("CreditTransaction", creditTransactionSchema);
export default CreditTransaction;
