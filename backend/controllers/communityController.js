// controllers/communityController.js — réseau social DJ (IDEA-030) :
// amis, fil de publications (partage privé entre amis ou public), sondages.
// Limites gratuites décidées par le propriétaire : 2 publications/semaine ;
// sondages et messagerie réservés aux comptes payants (contrôle serveur).
import asyncHandler from "../middleware/asyncHandler.js";
import Friendship from "../models/FriendshipModel.js";
import Post from "../models/PostModel.js";
import User from "../models/UserModel.js";
import { notify } from "../services/notificationService.js";

export const FREE_POSTS_PER_WEEK = 2;

// Compte payant au sens communauté : abonnement actif (toute offre), ou rôle
// pro/équipe (les pros paient leur propre offre, l'équipe administre).
export const hasPaidCommunity = (user) =>
  Boolean(
    user &&
      (["pro", "moderateur", "admin", "superadmin"].includes(user.role) ||
        (user.subscription?.status === "active" &&
          (!user.subscription.until || new Date(user.subscription.until) > new Date())))
  );

// Identifiants de mes amis ACCEPTÉS.
const friendIdsOf = async (userId) => {
  const links = await Friendship.find({
    status: "accepted",
    $or: [{ requester: userId }, { recipient: userId }],
  });
  return links.map((link) =>
    String(link.requester) === String(userId) ? link.recipient : link.requester
  );
};

const publicAuthor = (user) => ({
  _id: user?._id,
  name: user?.profile?.artistName || user?.name || "DJ",
  avatar: user?.avatar,
  isProfilePublic: Boolean(user?.isProfilePublic),
});

// ============================== AMIS ==============================

// @desc    Envoyer une demande d'ami (ou accepter l'inverse si elle existe)
// @route   POST /api/community/friends/:userId
// @access  Privé
const requestFriend = asyncHandler(async (req, res) => {
  const targetId = req.params.userId;
  if (String(targetId) === String(req.user._id)) {
    res.status(400);
    throw new Error("On ne s'ajoute pas soi-même 😉");
  }
  const target = await User.findOne({ _id: targetId, isActive: { $ne: false } });
  if (!target) {
    res.status(404);
    throw new Error("Utilisateur introuvable");
  }

  const existing = await Friendship.findOne({
    $or: [
      { requester: req.user._id, recipient: targetId },
      { requester: targetId, recipient: req.user._id },
    ],
  });
  if (existing) {
    if (existing.status === "accepted") {
      res.status(409);
      throw new Error("Vous êtes déjà amis");
    }
    if (String(existing.requester) === String(req.user._id)) {
      res.status(409);
      throw new Error("Demande déjà envoyée — en attente de réponse");
    }
    // L'autre m'avait déjà demandé : accepter directement.
    existing.status = "accepted";
    await existing.save();
    await notify(existing.requester, {
      type: "community",
      title: `🤝 ${req.user.profile?.artistName || req.user.name} a accepté votre demande d'ami !`,
      link: "/community",
    });
    return res.json(existing);
  }

  const friendship = await Friendship.create({
    requester: req.user._id,
    recipient: targetId,
  });
  await notify(targetId, {
    type: "community",
    title: `👋 ${req.user.profile?.artistName || req.user.name} vous a envoyé une demande d'ami`,
    link: "/community?tab=friends",
  });
  res.status(201).json(friendship);
});

// @desc    Accepter ou refuser une demande reçue
// @route   PUT /api/community/friends/:id
// @access  Privé (destinataire)
const respondFriend = asyncHandler(async (req, res) => {
  const friendship = await Friendship.findOne({
    _id: req.params.id,
    recipient: req.user._id,
    status: "pending",
  });
  if (!friendship) {
    res.status(404);
    throw new Error("Demande introuvable");
  }
  if (req.body.accept) {
    friendship.status = "accepted";
    await friendship.save();
    await notify(friendship.requester, {
      type: "community",
      title: `🤝 ${req.user.profile?.artistName || req.user.name} a accepté votre demande d'ami !`,
      link: "/community",
    });
    return res.json(friendship);
  }
  await friendship.deleteOne();
  res.json({ message: "Demande refusée" });
});

// @desc    Retirer un ami / annuler ma demande
// @route   DELETE /api/community/friends/:id
// @access  Privé (l'une des deux parties)
const removeFriend = asyncHandler(async (req, res) => {
  const friendship = await Friendship.findOne({
    _id: req.params.id,
    $or: [{ requester: req.user._id }, { recipient: req.user._id }],
  });
  if (!friendship) {
    res.status(404);
    throw new Error("Lien introuvable");
  }
  await friendship.deleteOne();
  res.json({ message: "Lien retiré" });
});

// @desc    Mes amis + demandes reçues/envoyées
// @route   GET /api/community/friends
// @access  Privé
const getFriends = asyncHandler(async (req, res) => {
  const links = await Friendship.find({
    $or: [{ requester: req.user._id }, { recipient: req.user._id }],
  })
    .populate("requester", "name avatar profile.artistName isProfilePublic")
    .populate("recipient", "name avatar profile.artistName isProfilePublic")
    .sort({ updatedAt: -1 });

  const mine = String(req.user._id);
  const friends = [];
  const incoming = [];
  const outgoing = [];
  for (const link of links) {
    const other = String(link.requester?._id) === mine ? link.recipient : link.requester;
    const row = { _id: link._id, user: publicAuthor(other) };
    if (link.status === "accepted") friends.push(row);
    else if (String(link.recipient?._id) === mine) incoming.push(row);
    else outgoing.push(row);
  }
  res.json({ friends, incoming, outgoing });
});

// @desc    Statut d'amitié avec un utilisateur (pour le bouton du profil)
// @route   GET /api/community/friends/status/:userId
// @access  Privé
const friendStatus = asyncHandler(async (req, res) => {
  const link = await Friendship.findOne({
    $or: [
      { requester: req.user._id, recipient: req.params.userId },
      { requester: req.params.userId, recipient: req.user._id },
    ],
  });
  if (!link) return res.json({ status: "none" });
  res.json({
    status:
      link.status === "accepted"
        ? "friends"
        : String(link.requester) === String(req.user._id)
        ? "sent"
        : "received",
    friendshipId: link._id,
  });
});

// ============================== PUBLICATIONS ==============================

// @desc    Publier (texte + lien + sondage) — quotas du cadrage propriétaire :
//          gratuit = 2 publications/semaine, sondages réservés aux payants.
// @route   POST /api/community/posts
// @access  Privé
const createPost = asyncHandler(async (req, res) => {
  const paid = hasPaidCommunity(req.user);
  const pollOptions = (Array.isArray(req.body.pollOptions) ? req.body.pollOptions : [])
    .map((option) => String(option).trim())
    .filter(Boolean)
    .slice(0, 4);

  if (pollOptions.length > 0 && !paid) {
    res.status(403);
    throw new Error("Les sondages sont réservés aux comptes payants — voir les offres");
  }
  if (!paid) {
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recent = await Post.countDocuments({
      author: req.user._id,
      createdAt: { $gt: weekAgo },
    });
    if (recent >= FREE_POSTS_PER_WEEK) {
      res.status(403);
      throw new Error(
        `Compte gratuit : ${FREE_POSTS_PER_WEEK} publications par semaine maximum — passez à une offre payante pour publier sans limite`
      );
    }
  }

  // Photo jointe : chemin issu de l'upload communautaire uniquement.
  const image = String(req.body.image || "");
  const post = await Post.create({
    author: req.user._id,
    text: String(req.body.text || "").trim().slice(0, 1000),
    link: String(req.body.link || "").trim().slice(0, 300),
    image: /^\/uploads\/posts\/[\w.-]+$/.test(image) ? image : undefined,
    visibility: req.body.visibility === "public" ? "public" : "friends",
    pollOptions,
  });
  res.status(201).json(post);
});

// @desc    Uploader la photo d'une publication (avant de publier)
// @route   POST /api/community/upload
// @access  Privé
const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error("Aucun fichier reçu");
  }
  res.status(201).json({ image: `/uploads/posts/${req.file.filename}` });
});

const shapePost = (post, userId, friendSet, isAdmin) => {
  const mine = String(post.author?._id) === String(userId);
  const myVote = post.pollVotes.find((v) => String(v.user) === String(userId));
  return {
    _id: post._id,
    author: publicAuthor(post.author),
    text: post.text,
    link: post.link,
    image: post.image,
    visibility: post.visibility,
    createdAt: post.createdAt,
    likes: post.likes.length,
    likedByMe: post.likes.some((id) => String(id) === String(userId)),
    comments: (post.comments || []).map((comment) => ({
      _id: comment._id,
      author: publicAuthor(comment.user),
      text: comment.text,
      createdAt: comment.createdAt,
      canDelete:
        isAdmin || mine || String(comment.user?._id) === String(userId),
    })),
    poll:
      post.pollOptions.length > 0
        ? {
            options: post.pollOptions.map((label, index) => ({
              label,
              votes: post.pollVotes.filter((v) => v.option === index).length,
            })),
            totalVotes: post.pollVotes.length,
            myVote: myVote ? myVote.option : null,
          }
        : null,
    canDelete: mine || isAdmin,
    isMine: mine,
  };
};

// @desc    Mon fil : tout / amis / public / mes publications (filtre)
// @route   GET /api/community/feed?page=&filter=
// @access  Privé
const getFeed = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const pageSize = 15;
  const friendIds = await friendIdsOf(req.user._id);
  const friendSet = new Set(friendIds.map(String));

  const FILTERS = {
    all: {
      $or: [
        { author: { $in: [req.user._id, ...friendIds] } },
        { visibility: "public" },
      ],
    },
    friends: { author: { $in: friendIds } },
    public: { visibility: "public" },
    mine: { author: req.user._id },
  };
  const filter = FILTERS[req.query.filter] || FILTERS.all;
  const [total, posts] = await Promise.all([
    Post.countDocuments(filter),
    Post.find(filter)
      .populate("author", "name avatar profile.artistName isProfilePublic")
      .populate("comments.user", "name avatar profile.artistName isProfilePublic")
      .sort({ createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize),
  ]);

  const isAdmin = ["moderateur", "admin", "superadmin"].includes(req.user.role);
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const postsThisWeek = await Post.countDocuments({
    author: req.user._id,
    createdAt: { $gt: weekAgo },
  });

  res.json({
    page,
    pages: Math.max(1, Math.ceil(total / pageSize)),
    posts: posts.map((post) => shapePost(post, req.user._id, friendSet, isAdmin)),
    quota: {
      paid: hasPaidCommunity(req.user),
      postsThisWeek,
      maxFree: FREE_POSTS_PER_WEEK,
    },
  });
});

// @desc    Aimer / ne plus aimer
// @route   POST /api/community/posts/:id/like
// @access  Privé
const toggleLike = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    res.status(404);
    throw new Error("Publication introuvable");
  }
  const liked = post.likes.some((id) => String(id) === String(req.user._id));
  await Post.updateOne(
    { _id: post._id },
    liked ? { $pull: { likes: req.user._id } } : { $addToSet: { likes: req.user._id } }
  );
  res.json({ liked: !liked });
});

// @desc    Voter à un sondage (un vote par personne, modifiable)
// @route   POST /api/community/posts/:id/poll
// @access  Privé
const votePoll = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  const option = Number(req.body.option);
  if (!post || post.pollOptions.length === 0) {
    res.status(404);
    throw new Error("Sondage introuvable");
  }
  if (!Number.isInteger(option) || option < 0 || option >= post.pollOptions.length) {
    res.status(400);
    throw new Error("Option invalide");
  }
  await Post.updateOne({ _id: post._id }, { $pull: { pollVotes: { user: req.user._id } } });
  await Post.updateOne(
    { _id: post._id },
    { $push: { pollVotes: { user: req.user._id, option } } }
  );
  res.json({ voted: option });
});

// @desc    Supprimer une publication (auteur ou modération)
// @route   DELETE /api/community/posts/:id
// @access  Privé
const deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    res.status(404);
    throw new Error("Publication introuvable");
  }
  const isAdmin = ["moderateur", "admin", "superadmin"].includes(req.user.role);
  if (String(post.author) !== String(req.user._id) && !isAdmin) {
    res.status(403);
    throw new Error("Cette publication ne vous appartient pas");
  }
  await post.deleteOne();
  res.json({ message: "Publication supprimée" });
});

// @desc    Commenter une publication (ouvert à tous les connectés)
// @route   POST /api/community/posts/:id/comments
// @access  Privé
const addComment = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    res.status(404);
    throw new Error("Publication introuvable");
  }
  if ((post.comments || []).length >= 200) {
    res.status(429);
    throw new Error("Cette publication a atteint sa limite de commentaires");
  }
  const text = String(req.body.text || "").trim().slice(0, 300);
  if (text.length < 1) {
    res.status(400);
    throw new Error("Commentaire vide");
  }
  post.comments.push({ user: req.user._id, text });
  await post.save();
  if (String(post.author) !== String(req.user._id)) {
    await notify(post.author, {
      type: "community",
      title: `💬 ${req.user.profile?.artistName || req.user.name} a commenté votre publication`,
      link: "/community",
    });
  }
  res.status(201).json({ message: "Commentaire publié" });
});

// @desc    Supprimer un commentaire (son auteur, l'auteur du post, modération)
// @route   DELETE /api/community/posts/:id/comments/:commentId
// @access  Privé
const deleteComment = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  const comment = post?.comments?.id(req.params.commentId);
  if (!post || !comment) {
    res.status(404);
    throw new Error("Commentaire introuvable");
  }
  const isAdmin = ["moderateur", "admin", "superadmin"].includes(req.user.role);
  const allowed =
    isAdmin ||
    String(comment.user) === String(req.user._id) ||
    String(post.author) === String(req.user._id);
  if (!allowed) {
    res.status(403);
    throw new Error("Ce commentaire ne vous appartient pas");
  }
  comment.deleteOne();
  await post.save();
  res.json({ message: "Commentaire supprimé" });
});

// @desc    Suggestions d'amis : DJs publics actifs, non liés, triés par XP
// @route   GET /api/community/suggestions
// @access  Privé
const getSuggestions = asyncHandler(async (req, res) => {
  const links = await Friendship.find({
    $or: [{ requester: req.user._id }, { recipient: req.user._id }],
  });
  const excluded = new Set([String(req.user._id)]);
  for (const link of links) {
    excluded.add(String(link.requester));
    excluded.add(String(link.recipient));
  }
  const users = await User.find({
    _id: { $nin: [...excluded] },
    isProfilePublic: true,
    isActive: { $ne: false },
  })
    .select("name avatar profile.artistName profile.musicStyles gamify.xp")
    .sort({ "gamify.xp": -1 })
    .limit(5);
  res.json(
    users.map((user) => ({
      ...publicAuthor(user),
      isProfilePublic: true,
      styles: (user.profile?.musicStyles || []).slice(0, 2),
    }))
  );
});

export {
  requestFriend,
  respondFriend,
  removeFriend,
  getFriends,
  friendStatus,
  createPost,
  uploadImage,
  getFeed,
  toggleLike,
  votePoll,
  deletePost,
  addComment,
  deleteComment,
  getSuggestions,
};
