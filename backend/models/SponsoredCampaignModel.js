import mongoose from "mongoose";

// Campagne sponsorisée d'un établissement (CLAUDE.md §8, DEC-083) : mise en
// avant payante sur la carte et dans les résultats, limitée à une période.
// RÈGLE ABSOLUE (§8) : le paiement ne touche JAMAIS la note de confiance,
// les avis ou le statut de vérification — uniquement le placement, et toute
// mise en avant est clairement badgée « Sponsorisé ».
const sponsoredCampaignSchema = new mongoose.Schema(
  {
    venue: { type: mongoose.Schema.Types.ObjectId, ref: "Venue", required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    // Emplacement (§8) : carte/résultats, encart actualités, ou promotion
    // d'une offre de prestation précise (DEC-084).
    placement: { type: String, enum: ["map", "news", "gig"], default: "map" },
    gig: { type: mongoose.Schema.Types.ObjectId, ref: "Gig" }, // placement "gig"
    days: { type: Number, enum: [7, 14, 30], required: true },
    priceEur: { type: Number, required: true, min: 0 },
    amountXpf: { type: Number, required: true, min: 0 },
    paymentRef: { type: String, required: true, unique: true }, // DL-… (Payment.reference)
    status: {
      type: String,
      enum: ["pending", "active", "ended", "cancelled"],
      default: "pending", // pending = en attente d'encaissement MobuPay
    },
    startAt: Date, // posés à l'ACTIVATION (encaissement), pas au checkout
    endAt: Date,
    stats: {
      impressions: { type: Number, default: 0 }, // apparitions dans les résultats carte
      clicks: { type: Number, default: 0 }, // ouvertures de la fiche
    },
    cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    cancelReason: { type: String, trim: true, maxlength: 300 },
  },
  { timestamps: true }
);

sponsoredCampaignSchema.index({ venue: 1, status: 1, endAt: -1 });
sponsoredCampaignSchema.index({ owner: 1, createdAt: -1 });
sponsoredCampaignSchema.index({ status: 1, endAt: 1 });

const SponsoredCampaign = mongoose.model("SponsoredCampaign", sponsoredCampaignSchema);
export default SponsoredCampaign;
