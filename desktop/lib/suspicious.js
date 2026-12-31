// desktop/lib/suspicious.js — fichiers corrompus ou suspects (§4.3).
// Heuristiques prudentes : on SIGNALE, on n'exécute jamais rien et on ne
// supprime jamais automatiquement.
"use strict";
const fs = require("fs");
const path = require("path");

// Signatures (magic bytes) attendues par extension.
const MAGIC = {
  ".mp3": [
    [0x49, 0x44, 0x33], // ID3
    [0xff], // trame MPEG (0xFFEx/0xFFFx — premier octet suffit en heuristique)
  ],
  ".flac": [[0x66, 0x4c, 0x61, 0x43]], // fLaC
  ".wav": [[0x52, 0x49, 0x46, 0x46]], // RIFF
  ".ogg": [[0x4f, 0x67, 0x67, 0x53]], // OggS
  ".m4a": [], // ftyp à l'offset 4 — testé spécifiquement
  ".aiff": [[0x46, 0x4f, 0x52, 0x4d]], // FORM
  ".aif": [[0x46, 0x4f, 0x52, 0x4d]],
};

const startsWith = (buffer, signature) => signature.every((byte, i) => buffer[i] === byte);

/**
 * Analyse une liste de fichiers scannés. Retourne [{ file, reasons: [...] }]
 * pour ceux qui méritent un œil humain.
 */
const findSuspicious = (files) => {
  const flagged = [];
  for (const file of files) {
    const reasons = [];

    // ① Taille nulle ou dérisoire pour de l'audio.
    if (file.size === 0) reasons.push("empty");
    else if (file.size < 50 * 1024) reasons.push("tiny");

    // ② Double extension trompeuse (track.mp3.exe a déjà été filtré par le
    //    scanner, mais track.exe.mp3 mérite un signalement).
    const base = file.name.toLowerCase();
    if (/\.(exe|scr|bat|cmd|com|js|vbs|lnk)\.[a-z0-9]+$/.test(base)) {
      reasons.push("double_extension");
    }

    // ③ Entête incohérente avec l'extension (fichier renommé/corrompu).
    if (file.size > 0) {
      try {
        const fd = fs.openSync(file.path, "r");
        const head = Buffer.alloc(16);
        fs.readSync(fd, head, 0, 16, 0);
        fs.closeSync(fd);
        const ext = file.ext;
        if (ext === ".m4a" || ext === ".aac") {
          const ftyp = head.slice(4, 8).toString("latin1");
          if (ext === ".m4a" && ftyp !== "ftyp") reasons.push("bad_header");
        } else if (MAGIC[ext] && MAGIC[ext].length) {
          const ok = MAGIC[ext].some((sig) => startsWith(head, sig));
          if (!ok) reasons.push("bad_header");
        }
        // Exécutable Windows déguisé en audio : signature MZ.
        if (head[0] === 0x4d && head[1] === 0x5a) reasons.push("executable_disguised");
      } catch {
        reasons.push("unreadable");
      }
    }

    if (reasons.length) flagged.push({ file, reasons });
  }
  return flagged;
};

module.exports = { findSuspicious };
