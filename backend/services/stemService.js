import path from "path";
import fs from "fs";
import { spawn } from "child_process";
import StemJob from "../models/StemJobModel.js";
import { refundCredits } from "./creditService.js";

// Séparation de stems (DEC-031) — Demucs (htdemucs) exécuté localement via le
// venv Python du projet. Traitement très gourmand en CPU : file d'attente
// stricte (1 job à la fois), progression remontée en base, fichiers supprimés
// automatiquement après 24 h (confidentialité + espace disque).

const ROOT = path.resolve();
const STEMS_DIR = path.join(ROOT, "uploads", "stems");
// Dossier de travail temporaire de Demucs (purgé au démarrage).
const WORK_DIR = path.join(STEMS_DIR, "work");
const PYTHON =
  process.env.STEMS_PYTHON ||
  path.join(ROOT, "backend", "python", "venv", "Scripts", "python.exe");
const MODEL = process.env.STEMS_MODEL || "htdemucs";
const RETENTION_MS = 24 * 60 * 60 * 1000;

fs.mkdirSync(WORK_DIR, { recursive: true });

// ===== File d'attente en mémoire (1 traitement à la fois) =====

const queue = [];
let busy = false;

export const queueLength = () => queue.length + (busy ? 1 : 0);

export const enqueueStemJob = (jobId) => {
  queue.push(String(jobId));
  processNext();
};

const processNext = () => {
  if (busy) return;
  const jobId = queue.shift();
  if (!jobId) return;
  busy = true;
  runJob(jobId)
    .catch((err) => console.error(`[stems] Job ${jobId}: ${err.message}`))
    .finally(() => {
      busy = false;
      processNext();
    });
};

// ===== Traitement d'un job =====

const runJob = async (jobId) => {
  const job = await StemJob.findById(jobId);
  if (!job || job.status !== "queued") return;

  job.status = "processing";
  await job.save();

  const workDir = path.join(WORK_DIR, String(job._id));
  const inputAbs = path.resolve(job.inputPath);

  try {
    if (!fs.existsSync(inputAbs)) throw new Error("Fichier source introuvable");

    const args = [
      "-m",
      "demucs",
      "-n",
      MODEL,
      "-d",
      "cpu",
      "--mp3",
      "--mp3-bitrate",
      "192",
      "--filename",
      "{stem}.{ext}",
      "-o",
      workDir,
    ];
    if (job.mode === "two") args.push("--two-stems", "vocals");
    args.push(inputAbs);

    await execDemucs(args, async (pct) => {
      // Mise à jour directe (updateOne) pour ne pas entrer en conflit avec
      // le document chargé ci-dessus.
      await StemJob.updateOne(
        { _id: job._id, status: "processing" },
        { progress: pct }
      ).catch(() => {});
    });

    // Demucs écrit dans <workDir>/<modèle>/<stem>.mp3 (template --filename).
    const outDir = path.join(workDir, MODEL);
    const files = fs.existsSync(outDir)
      ? fs.readdirSync(outDir).filter((f) => f.toLowerCase().endsWith(".mp3"))
      : [];
    if (!files.length) throw new Error("Aucun stem produit par Demucs");

    const finalDir = path.join(STEMS_DIR, String(job._id));
    fs.mkdirSync(finalDir, { recursive: true });
    const stems = files.map((f) => {
      const dest = path.join(finalDir, f);
      fs.renameSync(path.join(outDir, f), dest);
      return { name: path.basename(f, ".mp3"), size: fs.statSync(dest).size };
    });

    job.stems = stems;
    job.status = "done";
    job.progress = 100;
    job.error = undefined;
    job.expiresAt = new Date(Date.now() + RETENTION_MS);
    await job.save();
    console.log(
      `[stems] Job ${job._id} terminé (${stems.length} stems, mode ${job.mode})`
    );
  } catch (err) {
    console.error(`[stems] Job ${job._id} en erreur : ${err.message}`);
    job.status = "error";
    job.progress = 0;
    job.error =
      "La séparation a échoué. Vérifiez le fichier audio et réessayez.";
    await job.save().catch(() => {});
    // Échec technique : les crédits débités sont remboursés (DEC-037).
    if (job.creditCost > 0) {
      await refundCredits(job.user, "stems", job.creditCost, "séparation échouée");
    }
  } finally {
    // Nettoyage : dossier de travail + fichier source (plus nécessaire).
    fs.rmSync(workDir, { recursive: true, force: true });
    fs.rmSync(inputAbs, { force: true });
  }
};

// Lance Demucs et remonte la progression (tqdm écrit « NN%| » sur stderr).
const execDemucs = (args, onProgress) =>
  new Promise((resolve, reject) => {
    const child = spawn(PYTHON, args, { windowsHide: true });

    let lastPct = -1;
    let lastSent = 0;
    let stderrTail = "";

    child.stderr.on("data", (chunk) => {
      const text = chunk.toString();
      stderrTail = (stderrTail + text).slice(-2000);
      const matches = text.match(/(\d{1,3})%\|/g);
      if (matches) {
        const pct = Math.min(
          99,
          parseInt(matches[matches.length - 1], 10) || 0
        );
        const now = Date.now();
        // Limite les écritures en base : tous les 2 s ou tous les 5 %.
        if (pct > lastPct && (now - lastSent > 2000 || pct - lastPct >= 5)) {
          lastPct = pct;
          lastSent = now;
          onProgress(pct);
        }
      }
    });

    child.on("error", (err) =>
      reject(new Error(`Impossible de lancer Python/Demucs : ${err.message}`))
    );
    child.on("close", (code) => {
      if (code === 0) return resolve();
      const tail = stderrTail.split("\n").filter(Boolean).slice(-3).join(" | ");
      reject(new Error(`Demucs a échoué (code ${code}) : ${tail}`));
    });
  });

// ===== Fichiers =====

export const stemFileAbsPath = (job, stemName) =>
  path.join(STEMS_DIR, String(job._id), `${stemName}.mp3`);

export const removeJobFiles = (job) => {
  fs.rmSync(path.join(STEMS_DIR, String(job._id)), {
    recursive: true,
    force: true,
  });
  if (job.inputPath) fs.rmSync(path.resolve(job.inputPath), { force: true });
};

// ===== Démarrage + nettoyage périodique =====

const cleanupExpired = async () => {
  try {
    const expired = await StemJob.find({ expiresAt: { $lt: new Date() } });
    for (const job of expired) {
      removeJobFiles(job);
      await job.deleteOne();
    }
    if (expired.length)
      console.log(`[stems] ${expired.length} séparation(s) expirée(s) purgée(s)`);
  } catch (err) {
    console.error(`[stems] Nettoyage : ${err.message}`);
  }
};

export const startStemService = async () => {
  try {
    // Les jobs interrompus par un redémarrage ne reprendront pas : on les
    // marque en erreur et on purge leurs fichiers temporaires.
    const stale = await StemJob.find({
      status: { $in: ["queued", "processing"] },
    });
    for (const job of stale) {
      removeJobFiles(job);
      job.status = "error";
      job.error = "Traitement interrompu par un redémarrage du serveur.";
      await job.save();
    }
    fs.rmSync(WORK_DIR, { recursive: true, force: true });
    fs.mkdirSync(WORK_DIR, { recursive: true });

    await cleanupExpired();
    setInterval(cleanupExpired, 60 * 60 * 1000);
    console.log(`[stems] Service prêt (modèle ${MODEL}, rétention 24 h)`);
  } catch (err) {
    console.error(`[stems] Démarrage : ${err.message}`);
  }
};
