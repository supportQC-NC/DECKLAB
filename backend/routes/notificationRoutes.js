import express from "express";
import {
  getMyNotifications,
  markRead,
  markAllRead,
} from "../controllers/notificationController.js";
import { protect } from "../middleware/authMiddleware.js";
import { openSseStream } from "../services/realtimeService.js";

const router = express.Router();

router.use(protect);
// Flux temps réel des notifications (SSE — IDEA-021).
router.get("/stream", (req, res) => openSseStream(req, res, `user:${req.user._id}`));

// ===== Push web (DEC-082) =====
router.get("/push/key", async (req, res) => {
  const { isPushConfigured } = await import("../services/pushService.js");
  res.json({
    enabled: await isPushConfigured(),
    publicKey: process.env.VAPID_PUBLIC_KEY || null,
  });
});
router.post("/push/subscribe", async (req, res, next) => {
  try {
    const { default: PushSubscription } = await import("../models/PushSubscriptionModel.js");
    const sub = req.body?.subscription;
    if (!sub?.endpoint || !sub?.keys?.p256dh || !sub?.keys?.auth) {
      res.status(400);
      throw new Error("Abonnement push invalide");
    }
    await PushSubscription.findOneAndUpdate(
      { endpoint: sub.endpoint },
      {
        user: req.user._id,
        endpoint: sub.endpoint,
        keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth },
        userAgent: String(req.headers["user-agent"] || "").slice(0, 200),
      },
      { upsert: true }
    );
    res.status(201).json({ message: "Notifications push activées sur cet appareil." });
  } catch (error) {
    next(error);
  }
});
router.delete("/push/subscribe", async (req, res, next) => {
  try {
    const { default: PushSubscription } = await import("../models/PushSubscriptionModel.js");
    await PushSubscription.deleteOne({ endpoint: String(req.body?.endpoint || ""), user: req.user._id });
    res.json({ message: "Notifications push désactivées sur cet appareil." });
  } catch (error) {
    next(error);
  }
});
// ===== Préférences push par catégorie (DEC-083) =====
const PUSH_PREF_KEYS = ["booking", "messages", "community", "promo", "system"];
router.get("/push/prefs", async (req, res, next) => {
  try {
    const { default: User } = await import("../models/UserModel.js");
    const me = await User.findById(req.user._id).select("pushPrefs").lean();
    const prefs = {};
    PUSH_PREF_KEYS.forEach((k) => {
      prefs[k] = me?.pushPrefs?.[k] !== false;
    });
    res.json(prefs);
  } catch (error) {
    next(error);
  }
});
router.put("/push/prefs", async (req, res, next) => {
  try {
    const { default: User } = await import("../models/UserModel.js");
    const $set = {};
    PUSH_PREF_KEYS.forEach((k) => {
      if (typeof req.body?.[k] === "boolean") $set[`pushPrefs.${k}`] = req.body[k];
    });
    if (Object.keys($set).length) await User.updateOne({ _id: req.user._id }, { $set });
    res.json({ message: "Préférences enregistrées" });
  } catch (error) {
    next(error);
  }
});

router.get("/", getMyNotifications);
router.put("/read-all", markAllRead);
router.put("/:id/read", markRead);

export default router;
