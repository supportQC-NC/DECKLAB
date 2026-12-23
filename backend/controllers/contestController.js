import asyncHandler from "../middleware/asyncHandler.js";
import Contest from "../models/ContestModel.js";
import ContestEntry from "../models/ContestEntryModel.js";
import ContestVote from "../models/ContestVoteModel.js";
import logAdminAction from "../services/adminLogService.js";
import { addXp } from "../services/gamifyService.js";

// Concours de mix mensuel (DEC-050).

// @desc    Concours en cours (ouvert ou en vote) + participations
// @route   GET /api/contests/current
// @access  Public (optionalAuth : marque mon vote / ma participation)
const getCurrentContest = asyncHandler(async (req, res) => {
  const contest = await Contest.findOne({ status: { $in: ["open", "voting"] } })
    .sort({ createdAt: -1 })
    .populate("winner");
  if (!contest) return res.json({ contest: null });

  const entries = await ContestEntry.find({ contest: contest._id })
    .populate("user", "name profile.artistName isProfilePublic")
    .sort(contest.status === "voting" ? { votes: -1, createdAt: 1 } : { createdAt: 1 });

  let myVote = null;
  let myEntry = null;
  if (req.user) {
    const vote = await ContestVote.findOne({ contest: contest._id, user: req.user._id });
    myVote = vote?.entry || null;
    myEntry = entries.find((e) => String(e.user?._id) === String(req.user._id))?._id || null;
  }

  res.json({
    contest: {
      _id: contest._id,
      title: contest.title,
      theme: contest.theme,
      monthKey: contest.monthKey,
      status: contest.status,
    },
    entries: entries.map((entry) => ({
      _id: entry._id,
      mixUrl: entry.mixUrl,
      description: entry.description,
      votes: contest.status === "voting" ? entry.votes : undefined,
      author: entry.user
        ? {
            _id: entry.user._id,
            name: entry.user.profile?.artistName || entry.user.name,
            isProfilePublic: entry.user.isProfilePublic,
          }
        : null,
    })),
    myVote,
    myEntry,
  });
});

// @desc    Dernier palmarès (concours clos avec vainqueur)
// @route   GET /api/contests/last-winner
// @access  Public
const getLastWinner = asyncHandler(async (req, res) => {
  const contest = await Contest.findOne({ status: "closed", winner: { $ne: null } })
    .sort({ updatedAt: -1 })
    .populate({ path: "winner", populate: { path: "user", select: "name profile.artistName" } });
  if (!contest?.winner) return res.json({ winner: null });
  res.json({
    winner: {
      contestTitle: contest.title,
      monthKey: contest.monthKey,
      name: contest.winner.user?.profile?.artistName || contest.winner.user?.name,
      mixUrl: contest.winner.mixUrl,
      votes: contest.winner.votes,
    },
  });
});

// @desc    Participer (un mix par utilisateur et par concours)
// @route   POST /api/contests/:id/entries
// @access  Privé
const submitEntry = asyncHandler(async (req, res) => {
  const contest = await Contest.findById(req.params.id);
  if (!contest || contest.status !== "open") {
    res.status(400);
    throw new Error("Les participations sont fermées");
  }
  if (await ContestEntry.exists({ contest: contest._id, user: req.user._id })) {
    res.status(409);
    throw new Error("Vous participez déjà à ce concours");
  }
  const entry = await ContestEntry.create({
    contest: contest._id,
    user: req.user._id,
    mixUrl: String(req.body.mixUrl || "").trim(),
    description: String(req.body.description || "").trim().slice(0, 500),
  });
  await addXp(req.user._id, 25);
  res.status(201).json(entry);
});

// @desc    Voter (un vote par concours, déplaçable)
// @route   POST /api/contests/:id/vote
// @access  Privé
const voteEntry = asyncHandler(async (req, res) => {
  const contest = await Contest.findById(req.params.id);
  if (!contest || contest.status !== "voting") {
    res.status(400);
    throw new Error("Le vote n'est pas ouvert");
  }
  const entry = await ContestEntry.findOne({ _id: req.body.entryId, contest: contest._id });
  if (!entry) {
    res.status(404);
    throw new Error("Participation introuvable");
  }
  if (String(entry.user) === String(req.user._id)) {
    res.status(400);
    throw new Error("On ne vote pas pour soi-même 😉");
  }

  const existing = await ContestVote.findOne({ contest: contest._id, user: req.user._id });
  if (existing) {
    if (String(existing.entry) === String(entry._id)) {
      return res.json({ message: "Vote déjà enregistré", entry: entry._id });
    }
    await ContestEntry.updateOne({ _id: existing.entry }, { $inc: { votes: -1 } });
    existing.entry = entry._id;
    await existing.save();
  } else {
    await ContestVote.create({ contest: contest._id, user: req.user._id, entry: entry._id });
  }
  await ContestEntry.updateOne({ _id: entry._id }, { $inc: { votes: 1 } });
  res.json({ message: "Vote enregistré", entry: entry._id });
});

// ============================== ADMIN ==============================

// @desc    Tous les concours
// @route   GET /api/admin/contests
// @access  Admin
const getAdminContests = asyncHandler(async (req, res) => {
  const contests = await Contest.find().sort({ createdAt: -1 }).limit(50);
  const counts = await ContestEntry.aggregate([
    { $group: { _id: "$contest", count: { $sum: 1 } } },
  ]);
  const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  res.json(
    contests.map((contest) => ({
      ...contest.toObject(),
      entryCount: countMap[String(contest._id)] || 0,
    }))
  );
});

// @desc    Créer un concours
// @route   POST /api/admin/contests
// @access  Admin
const createContest = asyncHandler(async (req, res) => {
  const contest = await Contest.create({
    title: String(req.body.title || "").trim(),
    theme: String(req.body.theme || "").trim(),
    monthKey: String(req.body.monthKey || "").trim() || new Date().toISOString().slice(0, 7),
    status: "draft",
    createdBy: req.user._id,
  });
  await logAdminAction(req.user, "contest.create", {
    targetType: "Contest",
    targetId: contest._id,
    details: { title: contest.title },
  });
  res.status(201).json(contest);
});

// @desc    Changer l'état / désigner le vainqueur
// @route   PUT /api/admin/contests/:id
// @access  Admin
const updateContest = asyncHandler(async (req, res) => {
  const contest = await Contest.findById(req.params.id);
  if (!contest) {
    res.status(404);
    throw new Error("Concours introuvable");
  }
  if (req.body.title) contest.title = String(req.body.title).trim();
  if (req.body.theme) contest.theme = String(req.body.theme).trim();
  if (["draft", "open", "voting", "closed"].includes(req.body.status)) {
    // Clôture : vainqueur = plus de votes, sauf choix explicite.
    if (req.body.status === "closed" && !contest.winner) {
      const top = await ContestEntry.findOne({ contest: contest._id }).sort({
        votes: -1,
        createdAt: 1,
      });
      if (top) {
        contest.winner = top._id;
        await addXp(top.user, 150);
      }
    }
    contest.status = req.body.status;
  }
  await contest.save();
  await logAdminAction(req.user, "contest.update", {
    targetType: "Contest",
    targetId: contest._id,
    details: { status: contest.status },
  });
  res.json(contest);
});

// @desc    Supprimer une participation (modération)
// @route   DELETE /api/admin/contests/entries/:entryId
// @access  Admin
const deleteEntry = asyncHandler(async (req, res) => {
  const entry = await ContestEntry.findById(req.params.entryId);
  if (!entry) {
    res.status(404);
    throw new Error("Participation introuvable");
  }
  await ContestVote.deleteMany({ entry: entry._id });
  await entry.deleteOne();
  await logAdminAction(req.user, "contest.entry.delete", {
    targetType: "ContestEntry",
    targetId: entry._id,
  });
  res.json({ message: "Participation supprimée" });
});

export {
  getCurrentContest,
  getLastWinner,
  submitEntry,
  voteEntry,
  getAdminContests,
  createContest,
  updateContest,
  deleteEntry,
};
