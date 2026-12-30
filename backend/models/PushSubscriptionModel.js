import mongoose from "mongoose";

// Abonnements push web (DEC-082) : un par navigateur/appareil et par
// utilisateur. Nettoyés automatiquement quand le navigateur répond 404/410.
const pushSubscriptionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    endpoint: { type: String, required: true, unique: true },
    keys: {
      p256dh: { type: String, required: true },
      auth: { type: String, required: true },
    },
    userAgent: { type: String, trim: true, maxlength: 200 },
  },
  { timestamps: true }
);

pushSubscriptionSchema.index({ user: 1 });

const PushSubscription = mongoose.model("PushSubscription", pushSubscriptionSchema);
export default PushSubscription;
