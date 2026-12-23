import fs from "fs";
import asyncHandler from "../middleware/asyncHandler.js";
import StemJob from "../models/StemJobModel.js";
import {
  enqueueStemJob,
  queueLength,
  removeJobFiles,
  stemFileAbsPath,
} from "../services/stemService.js";
import { spendCredits, refundCredits } from "../services/creditService.js";

// File d'attente plafonnée : le traitement est lourd (CPU), au-delà on
// demande de revenir plus tard plutôt que d'empiler des heures de calcul.
const MAX_QUEUE = 8;
const STEM_NAME_RX = /^[a-z_]{2,20}$/;

const publicJob = (job) => ({
  _id: job._id,
  originalName: job.originalName,
  mode: job.mode,
  status: job.status,
  progress: job.progress,
  error: job.error,
  stems: (job.stems || []).map((s) => s.name),
  createdAt: job.createdAt,
  expiresAt: job.expiresAt,
});

// @desc    Lancer une séparation de stems (upload d'un morceau)
// @route   POST /api/stems
// @access  Privé (quota 3 / jour / utilisateur — DEC-031)
const createStemJob = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error("Fichier audio requis (MP3, WAV, FLAC ou OGG, 50 Mo max)");
  }

  if (queueLength() >= MAX_QUEUE) {
    fs.rmSync(req.file.path, { force: true });
    res.status(503);
    throw new Error(
      "La file d'attente est pleine. Réessayez dans quelques minutes."
    );
  }

  const mode = req.body.mode === "two" ? "two" : "four";

  // Crédits IA (DEC-037) : débit au lancement, remboursé si échec technique.
  let cost = 0;
  try {
    ({ cost } = await spendCredits(req.user._id, "stems"));
  } catch (error) {
    fs.rmSync(req.file.path, { force: true });
    throw error;
  }

  let job;
  try {
    job = await StemJob.create({
      user: req.user._id,
      originalName: String(req.file.originalname || "morceau").slice(0, 120),
      inputPath: req.file.path,
      mode,
      creditCost: cost,
    });
  } catch (error) {
    await refundCredits(req.user._id, "stems", cost, "création du job échouée");
    fs.rmSync(req.file.path, { force: true });
    throw error;
  }

  enqueueStemJob(job._id);
  res.status(201).json(publicJob(job));
});

// @desc    Mes séparations (10 dernières)
// @route   GET /api/stems
// @access  Privé
const listMyStemJobs = asyncHandler(async (req, res) => {
  const jobs = await StemJob.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(10);
  res.json(jobs.map(publicJob));
});

// Charge un job et vérifie qu'il appartient bien à l'utilisateur connecté.
const findOwnJob = async (req, res) => {
  const job = await StemJob.findById(req.params.id).catch(() => null);
  if (!job || String(job.user) !== String(req.user._id)) {
    res.status(404);
    throw new Error("Séparation introuvable");
  }
  return job;
};

// @desc    Statut d'une séparation (polling du frontend)
// @route   GET /api/stems/:id
// @access  Privé (propriétaire)
const getStemJob = asyncHandler(async (req, res) => {
  const job = await findOwnJob(req, res);
  res.json(publicJob(job));
});

// @desc    Écoute ou téléchargement d'un stem (jamais servi statiquement)
// @route   GET /api/stems/:id/files/:stem  (?download=1 pour télécharger)
// @access  Privé (propriétaire)
const streamStemFile = asyncHandler(async (req, res) => {
  const job = await findOwnJob(req, res);
  const name = String(req.params.stem);
  if (
    !STEM_NAME_RX.test(name) ||
    !(job.stems || []).some((s) => s.name === name)
  ) {
    res.status(404);
    throw new Error("Stem introuvable");
  }

  const filePath = stemFileAbsPath(job, name);
  if (!fs.existsSync(filePath)) {
    res.status(410);
    throw new Error("Fichier expiré");
  }

  if (req.query.download) {
    const base = job.originalName.replace(/\.[^.]+$/, "").slice(0, 60);
    return res.download(filePath, `${base} - ${name}.mp3`);
  }
  res.sendFile(filePath);
});

// @desc    Supprimer une séparation et ses fichiers
// @route   DELETE /api/stems/:id
// @access  Privé (propriétaire)
const deleteStemJob = asyncHandler(async (req, res) => {
  const job = await findOwnJob(req, res);
  if (job.status === "queued" || job.status === "processing") {
    res.status(409);
    throw new Error("Impossible de supprimer une séparation en cours");
  }
  removeJobFiles(job);
  await job.deleteOne();
  res.json({ message: "Séparation supprimée" });
});

export {
  createStemJob,
  listMyStemJobs,
  getStemJob,
  streamStemFile,
  deleteStemJob,
};
