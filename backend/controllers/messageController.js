import asyncHandler from "../middleware/asyncHandler.js";
import Conversation from "../models/ConversationModel.js";
import Message from "../models/MessageModel.js";
import Application from "../models/ApplicationModel.js";
import Gig from "../models/GigModel.js";
import { notify } from "../services/notificationService.js";

// Une conversation ne s'ouvre qu'entre le créateur d'une offre et un candidat
// de cette offre (contexte professionnel — DEC-028).
const hasBookingLink = async (userA, userB, gigId) => {
  const gig = await Gig.findById(gigId);
  if (!gig) return false;
  const creator = String(gig.createdBy);
  const other = creator === String(userA) ? userB : creator === String(userB) ? userA : null;
  if (!other) return false;
  const application = await Application.findOne({ gig: gig._id, dj: other });
  return Boolean(application);
};

// @desc    Ouvrir (ou retrouver) une conversation. Deux contextes :
//          - booking (gigId) : établissement ↔ candidat (DEC-028) ;
//          - amis (sans gigId — IDEA-030) : entre amis ACCEPTÉS, l'initiateur
//            doit avoir un compte payant (règle du propriétaire). Répondre
//            dans une conversation existante reste ouvert à tous.
// @route   POST /api/messages/start  { userId, gigId? }
// @access  Privé
const startConversation = asyncHandler(async (req, res) => {
  const { userId, gigId } = req.body;
  if (!userId) {
    res.status(400);
    throw new Error("Destinataire requis");
  }
  if (String(userId) === String(req.user._id)) {
    res.status(400);
    throw new Error("Conversation avec vous-même impossible");
  }

  const { listingId } = req.body;
  if (gigId) {
    if (!(await hasBookingLink(req.user._id, userId, gigId))) {
      res.status(403);
      throw new Error("La messagerie s'ouvre entre l'établissement d'une offre et ses candidats");
    }
  } else if (listingId) {
    // Contact marketplace (IDEA-045) : acheteur → vendeur d'une annonce active,
    // ouvert à tout connecté (mise en relation, pas de paiement géré).
    const { default: Listing } = await import("../models/ListingModel.js");
    const listing = await Listing.findOne({ _id: listingId, seller: userId });
    if (!listing) {
      res.status(404);
      throw new Error("Annonce introuvable");
    }
  } else {
    // Discussion entre amis (IDEA-030) : amitié acceptée + compte payant.
    const { hasPaidCommunity } = await import("./communityController.js");
    if (!hasPaidCommunity(req.user)) {
      res.status(403);
      throw new Error("Démarrer une discussion est réservé aux comptes payants — voir les offres");
    }
    const { default: Friendship } = await import("../models/FriendshipModel.js");
    const friends = await Friendship.exists({
      status: "accepted",
      $or: [
        { requester: req.user._id, recipient: userId },
        { requester: userId, recipient: req.user._id },
      ],
    });
    if (!friends) {
      res.status(403);
      throw new Error("Vous devez d'abord être amis pour discuter");
    }
  }

  let conversation = await Conversation.findOne({
    gig: gigId || null,
    participants: { $all: [req.user._id, userId] },
  });
  if (!conversation) {
    conversation = await Conversation.create({
      participants: [req.user._id, userId],
      gig: gigId || undefined,
    });
  }
  res.status(201).json(conversation);
});

// @desc    Mes conversations (dernier message + non-lus)
// @route   GET /api/messages
// @access  Privé
const getMyConversations = asyncHandler(async (req, res) => {
  const conversations = await Conversation.find({ participants: req.user._id })
    .populate("participants", "name avatar profile.artistName")
    .populate("gig", "title")
    .sort({ lastMessageAt: -1 })
    .lean();

  const unreadCounts = await Message.aggregate([
    { $match: { conversation: { $in: conversations.map((c) => c._id) }, readBy: { $ne: req.user._id }, sender: { $ne: req.user._id } } },
    { $group: { _id: "$conversation", count: { $sum: 1 } } },
  ]);
  const map = Object.fromEntries(unreadCounts.map((u) => [String(u._id), u.count]));
  conversations.forEach((c) => (c.unread = map[String(c._id)] || 0));

  res.json(conversations);
});

// @desc    Messages d'une conversation (marqués lus)
// @route   GET /api/messages/:id
// @access  Privé (participant)
const getMessages = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findOne({
    _id: req.params.id,
    participants: req.user._id,
  });
  if (!conversation) {
    res.status(404);
    throw new Error("Conversation introuvable");
  }
  await Message.updateMany(
    { conversation: conversation._id, readBy: { $ne: req.user._id } },
    { $addToSet: { readBy: req.user._id } }
  );
  const messages = await Message.find({ conversation: conversation._id })
    .sort({ createdAt: 1 })
    .limit(200);
  res.json(messages);
});

// @desc    Envoyer un message
// @route   POST /api/messages/:id
// @access  Privé (participant)
const sendMessage = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findOne({
    _id: req.params.id,
    participants: req.user._id,
  });
  if (!conversation) {
    res.status(404);
    throw new Error("Conversation introuvable");
  }
  const text = String(req.body.text || "").trim();
  if (!text) {
    res.status(400);
    throw new Error("Message vide");
  }

  const message = await Message.create({
    conversation: conversation._id,
    sender: req.user._id,
    text,
    readBy: [req.user._id],
  });
  conversation.lastMessageAt = new Date();
  conversation.lastMessageText = text.slice(0, 120);
  await conversation.save();

  const recipient = conversation.participants.find(
    (p) => String(p) !== String(req.user._id)
  );
  await notify(recipient, {
    type: "message",
    title: `💬 Nouveau message de ${req.user.profile?.artistName || req.user.name}`,
    link: `/messages?c=${conversation._id}`,
  });

  res.status(201).json(message);
});

export { startConversation, getMyConversations, getMessages, sendMessage };
