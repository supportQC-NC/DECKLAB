import asyncHandler from "../middleware/asyncHandler.js";
import Notification from "../models/NotificationModel.js";

// @desc    Mes notifications (+ compteur de non-lus)
// @route   GET /api/notifications
// @access  Privé
const getMyNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(30);
  const unread = await Notification.countDocuments({ user: req.user._id, read: false });
  res.json({ notifications, unread });
});

// @desc    Marquer une notification comme lue
// @route   PUT /api/notifications/:id/read
// @access  Privé
const markRead = asyncHandler(async (req, res) => {
  await Notification.updateOne(
    { _id: req.params.id, user: req.user._id },
    { read: true }
  );
  res.json({ ok: true });
});

// @desc    Tout marquer comme lu
// @route   PUT /api/notifications/read-all
// @access  Privé
const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
  res.json({ ok: true });
});

export { getMyNotifications, markRead, markAllRead };
