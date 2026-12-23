import asyncHandler from "../middleware/asyncHandler.js";
import Party from "../models/PartyModel.js";
import PartyRequest from "../models/PartyRequestModel.js";
import { addXp } from "../services/gamifyService.js";
import { emitPartyUpdate, openSseStream } from "../services/realtimeService.js";

// Live Requests (DEC-044) — le public participe SANS compte, le DJ pilote.

const PARTY_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_OPEN_PER_HOST = 3;
const MAX_PENDING_PER_PARTY = 150;
const MAX_PENDING_PER_TOKEN = 3; // demandes en attente max par appareil
const REQUEST_COOLDOWN_MS = 60 * 1000; // délai mini entre 2 demandes d'un appareil
const MAX_BANS_PER_PARTY = 200;
const TOKEN_RX = /^[a-zA-Z0-9_-]{8,64}$/;

// Ban actif de cet appareil sur cette soirée (les bans expirés sont ignorés).
const activeBan = (party, clientToken) => {
  if (!clientToken) return null;
  const now = new Date();
  return (
    (party.bans || []).find(
      (ban) => ban.clientToken === clientToken && (!ban.until || ban.until > now)
    ) || null
  );
};

const publicParty = (party) => ({
  code: party.code,
  name: party.name,
  status: party.status,
  requestsEnabled: party.requestsEnabled,
});

const publicRequest = (request, clientToken) => ({
  _id: request._id,
  title: request.title,
  artist: request.artist,
  votes: request.votes,
  status: request.status,
  hasVoted: clientToken ? request.voterTokens.includes(clientToken) : false,
  isMine: clientToken ? request.clientToken === clientToken : false,
  createdAt: request.createdAt,
});

const findOpenParty = async (code, res) => {
  const party = await Party.findOne({ code: String(code).toUpperCase() });
  if (!party || party.expiresAt < new Date()) {
    res.status(404);
    throw new Error("Soirée introuvable ou terminée");
  }
  return party;
};

// ============================== PUBLIC (sans compte) ==============================

// @desc    État d'une soirée + file des demandes (page publique, polling)
// @route   GET /api/party/:code?token=
// @access  Public
const getParty = asyncHandler(async (req, res) => {
  const party = await findOpenParty(req.params.code, res);
  const requests = await PartyRequest.find({ party: party._id, status: { $ne: "rejected" } })
    .sort({ status: 1, votes: -1, createdAt: 1 })
    .limit(100);
  const clientToken = TOKEN_RX.test(String(req.query.token || "")) ? req.query.token : null;
  // L'appareil banni le voit dès l'arrivée sur la page (scan du QR compris).
  const ban = activeBan(party, clientToken);
  res.json({
    party: publicParty(party),
    requests: requests.map((r) => publicRequest(r, clientToken)),
    banned: ban ? { until: ban.until || null } : null,
  });
});

// @desc    Proposer un titre
// @route   POST /api/party/:code/requests
// @access  Public (rate-limité, jeton client requis)
const createRequest = asyncHandler(async (req, res) => {
  const party = await findOpenParty(req.params.code, res);
  if (party.status !== "open" || !party.requestsEnabled) {
    res.status(403);
    throw new Error("Les demandes sont fermées pour cette soirée");
  }
  const clientToken = String(req.body.clientToken || "");
  if (!TOKEN_RX.test(clientToken)) {
    res.status(400);
    throw new Error("Session invalide — rechargez la page");
  }
  if (activeBan(party, clientToken)) {
    res.status(403);
    throw new Error("Vous avez été exclu des demandes pour cette soirée");
  }
  const title = String(req.body.title || "").trim().slice(0, 120);
  const artist = String(req.body.artist || "").trim().slice(0, 80);
  if (title.length < 2) {
    res.status(400);
    throw new Error("Indiquez un titre");
  }

  const pending = await PartyRequest.countDocuments({ party: party._id, status: "pending" });
  if (pending >= MAX_PENDING_PER_PARTY) {
    res.status(429);
    throw new Error("La file est pleine — votez plutôt pour une demande existante !");
  }

  // Titre déjà demandé (insensible à la casse) → on transforme en vote.
  const existing = await PartyRequest.findOne({
    party: party._id,
    status: "pending",
    title: new RegExp(`^${title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
  });
  if (existing) {
    if (!existing.voterTokens.includes(clientToken)) {
      existing.votes += 1;
      existing.voterTokens.push(clientToken);
      await existing.save();
    }
    emitPartyUpdate(party.code);
    return res.status(200).json({
      merged: true,
      request: publicRequest(existing, clientToken),
      message: "Ce titre était déjà demandé — votre voix s'y ajoute !",
    });
  }

  // Anti-spam par appareil (après la fusion en vote, qui reste permise) :
  // plafond de demandes en attente + délai minimum entre deux demandes.
  const [myPending, myLast] = await Promise.all([
    PartyRequest.countDocuments({ party: party._id, clientToken, status: "pending" }),
    PartyRequest.findOne({ party: party._id, clientToken }).sort({ createdAt: -1 }),
  ]);
  if (myPending >= MAX_PENDING_PER_TOKEN) {
    res.status(429);
    throw new Error(
      `Vous avez déjà ${MAX_PENDING_PER_TOKEN} demandes en attente — votez plutôt pour les autres !`
    );
  }
  if (myLast && Date.now() - myLast.createdAt.getTime() < REQUEST_COOLDOWN_MS) {
    res.status(429);
    throw new Error("Doucement ! Attendez une minute entre deux demandes.");
  }

  const request = await PartyRequest.create({
    party: party._id,
    title,
    artist,
    clientToken,
    voterTokens: [clientToken],
  });
  emitPartyUpdate(party.code); // temps réel (IDEA-021)
  res.status(201).json({ request: publicRequest(request, clientToken) });
});

// @desc    Voter pour une demande (1 voix par appareil)
// @route   POST /api/party/:code/requests/:id/vote
// @access  Public
const voteRequest = asyncHandler(async (req, res) => {
  const party = await findOpenParty(req.params.code, res);
  const clientToken = String(req.body.clientToken || "");
  if (!TOKEN_RX.test(clientToken)) {
    res.status(400);
    throw new Error("Session invalide — rechargez la page");
  }
  if (activeBan(party, clientToken)) {
    res.status(403);
    throw new Error("Vous avez été exclu des demandes pour cette soirée");
  }
  const request = await PartyRequest.findOneAndUpdate(
    {
      _id: req.params.id,
      party: party._id,
      status: "pending",
      voterTokens: { $ne: clientToken },
    },
    { $inc: { votes: 1 }, $push: { voterTokens: clientToken } },
    { new: true }
  );
  if (!request) {
    res.status(409);
    throw new Error("Vote déjà pris en compte");
  }
  emitPartyUpdate(party.code);
  res.json({ request: publicRequest(request, clientToken) });
});

// @desc    Flux temps réel d'une soirée (SSE — IDEA-021) : notifié à chaque
//          demande, vote ou action du DJ ; le client recharge alors la file.
// @route   GET /api/party/:code/stream
// @access  Public
const streamParty = asyncHandler(async (req, res) => {
  const party = await findOpenParty(req.params.code, res);
  openSseStream(req, res, `party:${party.code}`);
});

// ============================== HÔTE (DJ connecté) ==============================

// @desc    Ouvrir une soirée
// @route   POST /api/party
// @access  Privé
const createParty = asyncHandler(async (req, res) => {
  const openCount = await Party.countDocuments({
    host: req.user._id,
    status: "open",
    expiresAt: { $gt: new Date() },
  });
  if (openCount >= MAX_OPEN_PER_HOST) {
    res.status(400);
    throw new Error("Fermez une soirée en cours avant d'en ouvrir une nouvelle");
  }

  // Code unique (rares collisions : on retente).
  let code;
  for (let i = 0; i < 5; i++) {
    code = Party.generateCode();
    if (!(await Party.exists({ code }))) break;
  }

  const party = await Party.create({
    host: req.user._id,
    name: String(req.body.name || "").trim().slice(0, 80) || "Ma soirée",
    code,
    expiresAt: new Date(Date.now() + PARTY_TTL_MS),
  });
  await addXp(req.user._id, 10, { badges: ["first_party"] });
  res.status(201).json(party);
});

// @desc    Mes soirées actives
// @route   GET /api/party/mine/active
// @access  Privé
const getMyParties = asyncHandler(async (req, res) => {
  const parties = await Party.find({
    host: req.user._id,
    expiresAt: { $gt: new Date() },
  }).sort({ createdAt: -1 });
  res.json(parties);
});

// Charge une soirée appartenant à l'hôte.
const findOwnParty = async (req, res) => {
  const party = await Party.findById(req.params.id);
  if (!party || String(party.host) !== String(req.user._id)) {
    res.status(404);
    throw new Error("Soirée introuvable");
  }
  return party;
};

// @desc    File complète côté DJ (y compris jouées/rejetées)
// @route   GET /api/party/manage/:id
// @access  Privé (hôte)
const getPartyAsHost = asyncHandler(async (req, res) => {
  const party = await findOwnParty(req, res);
  const requests = await PartyRequest.find({ party: party._id })
    .sort({ status: 1, votes: -1, createdAt: 1 })
    .limit(200);
  res.json({ party, requests });
});

// @desc    Régler la soirée (fermer, suspendre les demandes…)
// @route   PATCH /api/party/manage/:id
// @access  Privé (hôte)
const updateParty = asyncHandler(async (req, res) => {
  const party = await findOwnParty(req, res);
  if (req.body.status && ["open", "closed"].includes(req.body.status)) {
    party.status = req.body.status;
  }
  if (req.body.requestsEnabled !== undefined) {
    party.requestsEnabled = Boolean(req.body.requestsEnabled);
  }
  await party.save();
  emitPartyUpdate(party.code);
  res.json(party);
});

// @desc    Traiter une demande (jouée / rejetée / réinitialisée)
// @route   PATCH /api/party/manage/:id/requests/:requestId
// @access  Privé (hôte)
const updateRequest = asyncHandler(async (req, res) => {
  const party = await findOwnParty(req, res);
  const status = req.body.status;
  if (!["pending", "played", "rejected"].includes(status)) {
    res.status(400);
    throw new Error("Statut invalide");
  }
  const request = await PartyRequest.findOneAndUpdate(
    { _id: req.params.requestId, party: party._id },
    { status },
    { new: true }
  );
  if (!request) {
    res.status(404);
    throw new Error("Demande introuvable");
  }
  emitPartyUpdate(party.code);
  res.json(request);
});

// @desc    Bannir un appareil (temporaire ou définitif) — ses demandes en
//          attente sont retirées de la file, il voit l'exclusion sur sa page.
// @route   POST /api/party/manage/:id/bans
// @access  Privé (hôte)
const banClient = asyncHandler(async (req, res) => {
  const party = await findOwnParty(req, res);
  const clientToken = String(req.body.clientToken || "");
  if (!TOKEN_RX.test(clientToken)) {
    res.status(400);
    throw new Error("Jeton invalide");
  }
  // minutes > 0 : ban temporaire (plafonné à la durée de vie de la soirée) ;
  // 0 ou absent : définitif pour cette soirée.
  const minutes = Math.max(0, Math.min(24 * 60, Number(req.body.minutes) || 0));
  const until = minutes > 0 ? new Date(Date.now() + minutes * 60 * 1000) : null;

  party.bans = (party.bans || []).filter((ban) => ban.clientToken !== clientToken);
  if (party.bans.length >= MAX_BANS_PER_PARTY) {
    res.status(429);
    throw new Error("Trop d'exclusions sur cette soirée");
  }
  party.bans.push({
    clientToken,
    until,
    reason: String(req.body.reason || "").trim().slice(0, 120),
  });
  await party.save();

  // Retire ses demandes en attente de la file publique.
  await PartyRequest.updateMany(
    { party: party._id, clientToken, status: "pending" },
    { status: "rejected" }
  );
  emitPartyUpdate(party.code);
  res.status(201).json(party);
});

// @desc    Lever un bannissement
// @route   DELETE /api/party/manage/:id/bans/:token
// @access  Privé (hôte)
const unbanClient = asyncHandler(async (req, res) => {
  const party = await findOwnParty(req, res);
  party.bans = (party.bans || []).filter(
    (ban) => ban.clientToken !== String(req.params.token)
  );
  await party.save();
  emitPartyUpdate(party.code);
  res.json(party);
});

export {
  getParty,
  createRequest,
  voteRequest,
  createParty,
  getMyParties,
  getPartyAsHost,
  updateParty,
  updateRequest,
  banClient,
  unbanClient,
  streamParty,
};
