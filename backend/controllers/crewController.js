// controllers/crewController.js — crews, collectifs de DJs (IDEA-043, MVP) :
// page publique, création (comptes payants), demandes d'adhésion acceptées
// par le propriétaire, candidature de GROUPE aux offres (champ crew sur la
// candidature — le pro voit les membres).
import asyncHandler from "../middleware/asyncHandler.js";
import Crew from "../models/CrewModel.js";
import { hasPaidCommunity } from "./communityController.js";
import { notify } from "../services/notificationService.js";

const memberFields = "name avatar profile.artistName isProfilePublic";

const shapeCrew = (crew, userId) => ({
  _id: crew._id,
  name: crew.name,
  bio: crew.bio,
  owner: crew.owner?._id || crew.owner,
  members: (crew.members || []).map((member) => ({
    _id: member._id,
    name: member.profile?.artistName || member.name,
    avatar: member.avatar,
    isProfilePublic: Boolean(member.isProfilePublic),
  })),
  pendingCount: (crew.pending || []).length,
  isOwner: String(crew.owner?._id || crew.owner) === String(userId),
  isMember: (crew.members || []).some((m) => String(m._id) === String(userId)),
  hasRequested: (crew.pending || []).some((p) => String(p) === String(userId)),
});

// @desc    Liste publique des crews / mon crew
// @route   GET /api/crews?mine=1
// @access  Privé
const getCrews = asyncHandler(async (req, res) => {
  const filter = req.query.mine
    ? { $or: [{ owner: req.user._id }, { members: req.user._id }] }
    : {};
  const crews = await Crew.find(filter)
    .populate("members", memberFields)
    .sort({ createdAt: -1 })
    .limit(50);
  res.json(crews.map((crew) => shapeCrew(crew, req.user._id)));
});

// @desc    Créer un crew (comptes payants — règle IDEA-043)
// @route   POST /api/crews
// @access  Privé (payant)
const createCrew = asyncHandler(async (req, res) => {
  if (!hasPaidCommunity(req.user)) {
    res.status(403);
    throw new Error("La création d'un crew est réservée aux comptes payants — voir les offres");
  }
  const existing = await Crew.findOne({
    $or: [{ owner: req.user._id }, { members: req.user._id }],
  });
  if (existing) {
    res.status(409);
    throw new Error("Vous faites déjà partie d'un crew — quittez-le d'abord");
  }
  const crew = await Crew.create({
    name: String(req.body.name || "").trim().slice(0, 60),
    bio: String(req.body.bio || "").trim().slice(0, 600),
    owner: req.user._id,
    members: [req.user._id],
  });
  res.status(201).json(crew);
});

// @desc    Demander à rejoindre / quitter
// @route   POST /api/crews/:id/join, POST /api/crews/:id/leave
// @access  Privé
const joinCrew = asyncHandler(async (req, res) => {
  const crew = await Crew.findById(req.params.id);
  if (!crew) {
    res.status(404);
    throw new Error("Crew introuvable");
  }
  const already = await Crew.exists({
    $or: [{ owner: req.user._id }, { members: req.user._id }],
  });
  if (already) {
    res.status(409);
    throw new Error("Vous faites déjà partie d'un crew");
  }
  if (crew.pending.some((p) => String(p) === String(req.user._id))) {
    res.status(409);
    throw new Error("Demande déjà envoyée");
  }
  crew.pending.push(req.user._id);
  await crew.save();
  await notify(crew.owner, {
    type: "community",
    title: `🎛️ ${req.user.profile?.artistName || req.user.name} veut rejoindre votre crew « ${crew.name} »`,
    link: "/community?tab=crew",
  });
  res.json({ requested: true });
});

const leaveCrew = asyncHandler(async (req, res) => {
  const crew = await Crew.findById(req.params.id);
  if (!crew) {
    res.status(404);
    throw new Error("Crew introuvable");
  }
  if (String(crew.owner) === String(req.user._id)) {
    // Le propriétaire qui part dissout le crew (MVP : pas de transfert).
    await crew.deleteOne();
    return res.json({ message: "Crew dissous" });
  }
  crew.members = crew.members.filter((m) => String(m) !== String(req.user._id));
  crew.pending = crew.pending.filter((p) => String(p) !== String(req.user._id));
  await crew.save();
  res.json({ message: "Crew quitté" });
});

// @desc    Accepter / refuser une demande (propriétaire)
// @route   PUT /api/crews/:id/requests/:userId
// @access  Privé (propriétaire)
const handleJoinRequest = asyncHandler(async (req, res) => {
  const crew = await Crew.findById(req.params.id);
  if (!crew || String(crew.owner) !== String(req.user._id)) {
    res.status(404);
    throw new Error("Crew introuvable");
  }
  const applicantId = req.params.userId;
  if (!crew.pending.some((p) => String(p) === String(applicantId))) {
    res.status(404);
    throw new Error("Demande introuvable");
  }
  crew.pending = crew.pending.filter((p) => String(p) !== String(applicantId));
  if (req.body.accept) {
    if (crew.members.length >= 10) {
      res.status(400);
      throw new Error("Crew complet (10 membres)");
    }
    crew.members.push(applicantId);
    await notify(applicantId, {
      type: "community",
      title: `🎛️ Bienvenue dans le crew « ${crew.name} » !`,
      link: "/community?tab=crew",
    });
  }
  await crew.save();
  res.json(shapeCrew(await crew.populate("members", memberFields), req.user._id));
});

// @desc    Demandes en attente de MON crew (propriétaire)
// @route   GET /api/crews/mine/requests
// @access  Privé
const getMyCrewRequests = asyncHandler(async (req, res) => {
  const crew = await Crew.findOne({ owner: req.user._id }).populate("pending", memberFields);
  if (!crew) return res.json({ crew: null, requests: [] });
  res.json({
    crew: { _id: crew._id, name: crew.name },
    requests: (crew.pending || []).map((user) => ({
      _id: user._id,
      name: user.profile?.artistName || user.name,
      avatar: user.avatar,
    })),
  });
});

export { getCrews, createCrew, joinCrew, leaveCrew, handleJoinRequest, getMyCrewRequests };
