import mongoose from "mongoose";

// Notification générique (DEC-028) : Discovery, messagerie, abonnements…
const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, required: true }, // new_resource | message | subscription…
    title: { type: String, required: true, trim: true, maxlength: 200 },
    link: String, // route frontend (/discovery, /messages?c=…)
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

notificationSchema.index({ user: 1, read: 1, createdAt: -1 });
// TTL (audit 2026-12-30) : les notifications s'effacent après 90 jours —
// les alertes SOS écrivent jusqu'à 500 documents par offre, sans ménage
// la collection grossissait à vie.
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });

const Notification = mongoose.model("Notification", notificationSchema);
export default Notification;
