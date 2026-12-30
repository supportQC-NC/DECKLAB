// services/audioToolsService.js — sonde de la chaîne de traitement audio
// (CLAUDE.md §2, DEC-086) : vérifie la présence du venv Python (Demucs) et
// de FFmpeg sur la machine, pour l'écran /admin/health. Résultat mis en
// cache 10 min (les spawn sont coûteux et la réponse ne bouge pas).
import fs from "fs";
import path from "path";
import { spawn } from "child_process";

const VENV_PYTHON = path.join(
  path.resolve(),
  "backend",
  "python",
  "venv",
  "Scripts",
  "python.exe"
);

let cache = null;
let cachedAt = 0;

// Lance `cmd args` et résout la 1re ligne de sortie (null si absent/erreur).
const probeCommand = (cmd, args) =>
  new Promise((resolve) => {
    let settled = false;
    const done = (value) => {
      if (!settled) {
        settled = true;
        resolve(value);
      }
    };
    try {
      const child = spawn(cmd, args, { windowsHide: true });
      let output = "";
      child.stdout.on("data", (d) => (output += d.toString()));
      child.stderr.on("data", (d) => (output += d.toString()));
      child.on("error", () => done(null));
      child.on("close", (code) =>
        done(code === 0 ? output.split("\n")[0].trim().slice(0, 80) : null)
      );
      setTimeout(() => {
        child.kill();
        done(null);
      }, 5000).unref();
    } catch {
      done(null);
    }
  });

export const probeAudioTools = async () => {
  if (cache && Date.now() - cachedAt < 10 * 60 * 1000) return cache;
  const venvExists = fs.existsSync(VENV_PYTHON);
  const [python, ffmpeg] = await Promise.all([
    venvExists ? probeCommand(VENV_PYTHON, ["--version"]) : Promise.resolve(null),
    probeCommand("ffmpeg", ["-version"]),
  ]);
  cache = {
    pythonVenv: venvExists,
    python, // ex. "Python 3.11.9" ou null
    ffmpeg, // ex. "ffmpeg version 6.1" ou null
  };
  cachedAt = Date.now();
  return cache;
};
