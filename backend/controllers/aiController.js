import asyncHandler from "../middleware/asyncHandler.js";
import buildSetService from "../services/aiSetBuilderService.js";
import buildMixReport from "../services/mixReportService.js";
import buildCoach from "../services/coachService.js";
import buildBio from "../services/bioService.js";
import { spendCredits, refundCredits } from "../services/creditService.js";
import { addXp } from "../services/gamifyService.js";

const KEY_RX = /^(1[0-2]|[1-9])[ABab]$/;
const MAX_TRACKS = 40;

// @desc    Construire un set avec l'IA (AI Set Builder v1 — DEC-023)
// @route   POST /api/ai/set-builder
// @access  Privé (10 générations / jour / utilisateur)
const setBuilder = asyncHandler(async (req, res) => {
  const { tracks, durationMinutes, vibe } = req.body;

  if (!Array.isArray(tracks) || tracks.length < 2) {
    res.status(400);
    throw new Error("Fournissez au moins 2 morceaux");
  }
  if (tracks.length > MAX_TRACKS) {
    res.status(400);
    throw new Error(`Maximum ${MAX_TRACKS} morceaux par set`);
  }

  const cleaned = tracks.map((t, i) => {
    const title = String(t.title || "").trim().slice(0, 120);
    const bpm = Number(t.bpm);
    const key = String(t.key || "").trim().toUpperCase();
    const energy = t.energy !== undefined && t.energy !== "" ? Number(t.energy) : undefined;
    if (!title || !bpm || bpm < 40 || bpm > 250 || !KEY_RX.test(key)) {
      res.status(400);
      throw new Error(`Morceau ${i + 1} invalide (titre, BPM 40-250, clé Camelot requise)`);
    }
    return {
      title,
      bpm,
      key,
      energy: energy >= 1 && energy <= 10 ? energy : undefined,
    };
  });

  // Crédits IA (DEC-037) : débit avant l'appel, remboursement si échec technique.
  const { cost } = await spendCredits(req.user._id, "setbuilder");

  try {
    const result = await buildSetService(cleaned, {
      durationMinutes: Number(durationMinutes) || undefined,
      vibe: String(vibe || "").slice(0, 300),
      language: req.user.preferences?.language || "fr",
    });
    res.json(result);
  } catch (error) {
    await refundCredits(req.user._id, "setbuilder", cost);
    console.error(`[ai] Set builder: ${error.message}`);
    res.status(error.statusCode || 502);
    throw new Error(
      error.statusCode
        ? error.message
        : "Le service IA est momentanément indisponible. Réessayez."
    );
  }
});

// @desc    Rapport d'amélioration personnalisé du Mix Analyzer (DEC-039)
// @route   POST /api/ai/mix-report
// @access  Privé (crédits IA)
const mixReport = asyncHandler(async (req, res) => {
  const m = req.body?.metrics;
  if (
    !m ||
    !Array.isArray(m.segments) ||
    m.segments.length < 2 ||
    m.segments.length > 300 ||
    !Number.isFinite(Number(m.durationSec))
  ) {
    res.status(400);
    throw new Error("Métriques d'analyse invalides — relancez l'analyse locale");
  }

  // On ne transmet à l'IA que des valeurs numériques assainies.
  const metrics = {
    durationSec: Math.round(Number(m.durationSec)),
    peakDb: Number(m.peakDb) || 0,
    clipPct: Number(m.clipPct) || 0,
    lufs: m.lufs === null ? null : Number(m.lufs),
    plr: m.plr === null ? null : Number(m.plr),
    bpmMain: m.bpmMain === null ? null : Number(m.bpmMain),
    bpmStability: m.bpmStability === null ? null : Number(m.bpmStability),
    segments: m.segments.slice(0, 300).map((s) => ({
      start: Math.round(Number(s.start) || 0),
      energyDb: Number(s.energyDb) || -90,
      bpm: s.bpm === null || s.bpm === undefined ? null : Number(s.bpm),
    })),
  };

  const { cost } = await spendCredits(req.user._id, "mixreport");
  try {
    const result = await buildMixReport(
      metrics,
      req.user.preferences?.language || "fr"
    );
    await addXp(req.user._id, 15, { badges: ["first_mix_report"] });
    res.json(result);
  } catch (error) {
    await refundCredits(req.user._id, "mixreport", cost);
    console.error(`[ai] Mix report: ${error.message}`);
    res.status(error.statusCode || 502);
    throw new Error(
      error.statusCode
        ? error.message
        : "Le service IA est momentanément indisponible. Réessayez."
    );
  }
});

// @desc    Coach IA personnel (DEC-047)
// @route   POST /api/ai/coach
// @access  Privé (crédits IA)
const coach = asyncHandler(async (req, res) => {
  const message = String(req.body.message || "").trim();
  if (message.length < 2 || message.length > 2000) {
    res.status(400);
    throw new Error("Message entre 2 et 2000 caractères");
  }
  const history = Array.isArray(req.body.history) ? req.body.history.slice(-10) : [];

  const { cost } = await spendCredits(req.user._id, "coach");
  try {
    const result = await buildCoach(
      req.user,
      message,
      history,
      req.user.preferences?.language || "fr"
    );
    res.json(result);
  } catch (error) {
    await refundCredits(req.user._id, "coach", cost);
    console.error(`[ai] Coach: ${error.message}`);
    res.status(error.statusCode || 502);
    throw new Error(
      error.statusCode
        ? error.message
        : "Le coach est momentanément indisponible. Réessayez."
    );
  }
});

// @desc    Bio de press kit améliorée par l'IA (EPK — DEC-049)
// @route   POST /api/ai/bio
// @access  Privé (crédits IA)
const improveBio = asyncHandler(async (req, res) => {
  const { cost } = await spendCredits(req.user._id, "bio");
  try {
    const result = await buildBio(req.user, req.user.preferences?.language || "fr");
    res.json(result);
  } catch (error) {
    await refundCredits(req.user._id, "bio", cost);
    console.error(`[ai] Bio: ${error.message}`);
    res.status(error.statusCode || 502);
    throw new Error(
      error.statusCode ? error.message : "Le service IA est momentanément indisponible."
    );
  }
});

// @desc    Mashup Finder : paires compatibles + plans de construction (§4.5)
// @route   POST /api/ai/mashup
// @access  DJ Pro / Admin (gate dans la route) + crédits IA — DEC-084
const mashupFinder = asyncHandler(async (req, res) => {
  const { tracks, goal } = req.body;
  if (!Array.isArray(tracks) || tracks.length < 2) {
    res.status(400);
    throw new Error("Fournissez au moins 2 morceaux");
  }
  if (tracks.length > MAX_TRACKS) {
    res.status(400);
    throw new Error(`Maximum ${MAX_TRACKS} morceaux`);
  }
  const KINDS = ["acapella", "instrumental", "full"];
  const cleaned = tracks.map((t, i) => {
    const title = String(t.title || "").trim().slice(0, 120);
    const bpm = Number(t.bpm);
    const key = String(t.key || "").trim().toUpperCase();
    if (!title || !bpm || bpm < 40 || bpm > 250 || !KEY_RX.test(key)) {
      res.status(400);
      throw new Error(`Morceau ${i + 1} invalide (titre, BPM 40-250, clé Camelot requise)`);
    }
    return {
      title,
      bpm,
      key,
      kind: KINDS.includes(t.kind) ? t.kind : undefined,
    };
  });

  const { cost } = await spendCredits(req.user._id, "mashup");
  try {
    const { default: findMashups } = await import("../services/mashupService.js");
    const result = await findMashups(cleaned, {
      goal: String(goal || "").slice(0, 300),
      language: req.user.preferences?.language || "fr",
    });
    await addXp(req.user._id, 5);
    res.json(result);
  } catch (error) {
    await refundCredits(req.user._id, "mashup", cost);
    console.error(`[ai] Mashup finder: ${error.message}`);
    res.status(error.statusCode || 502);
    throw new Error(
      error.statusCode
        ? error.message
        : "Le service IA est momentanément indisponible. Réessayez."
    );
  }
});

// @desc    Programme d'entraînement personnalisé 4 semaines (§4.1, DEC-087)
// @route   POST /api/ai/training
// @access  Privé (crédits IA)
const trainingProgram = asyncHandler(async (req, res) => {
  const LEVELS = ["debutant", "confirme", "pro"];
  const level = LEVELS.includes(req.body.level) ? req.body.level : "debutant";
  const hoursPerWeek = Math.min(30, Math.max(1, Number(req.body.hoursPerWeek) || 3));

  const { cost } = await spendCredits(req.user._id, "training");
  try {
    const { default: buildTrainingProgram } = await import("../services/trainingService.js");
    const program = await buildTrainingProgram({
      level,
      goals: String(req.body.goals || "").slice(0, 300),
      hoursPerWeek,
      gear: String(req.body.gear || "").slice(0, 150),
      language: req.user.preferences?.language || "fr",
    });
    await addXp(req.user._id, 5);
    res.json(program);
  } catch (error) {
    await refundCredits(req.user._id, "training", cost);
    console.error(`[ai] Training: ${error.message}`);
    res.status(error.statusCode || 502);
    throw new Error(
      error.statusCode
        ? error.message
        : "Le service IA est momentanément indisponible. Réessayez."
    );
  }
});

export { setBuilder, mixReport, coach, improveBio, mashupFinder, trainingProgram };
