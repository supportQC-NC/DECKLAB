// desktop/lib/duplicates.js — détection de doublons (§4.3).
// Stratégie en entonnoir : taille identique → empreinte partielle (début +
// fin, 64 Ko) → empreinte complète SHA-1 pour confirmation. Aucun fichier
// n'est jamais supprimé automatiquement : on PROPOSE, l'utilisateur décide.
"use strict";
const fs = require("fs");
const crypto = require("crypto");

const CHUNK = 64 * 1024;

const partialHash = (filePath, size) => {
  const fd = fs.openSync(filePath, "r");
  try {
    const head = Buffer.alloc(Math.min(CHUNK, size));
    fs.readSync(fd, head, 0, head.length, 0);
    const hash = crypto.createHash("sha1").update(head);
    if (size > CHUNK * 2) {
      const tail = Buffer.alloc(CHUNK);
      fs.readSync(fd, tail, 0, CHUNK, size - CHUNK);
      hash.update(tail);
    }
    return hash.digest("hex");
  } finally {
    fs.closeSync(fd);
  }
};

const fullHash = (filePath) =>
  new Promise((resolve, reject) => {
    const hash = crypto.createHash("sha1");
    fs.createReadStream(filePath)
      .on("data", (chunk) => hash.update(chunk))
      .on("end", () => resolve(hash.digest("hex")))
      .on("error", reject);
  });

/**
 * Regroupe les doublons STRICTS (contenu identique octet à octet).
 * Retourne [{ hash, size, files: [fichier du scan…] }], plus gros groupes d'abord.
 */
const findDuplicates = async (files, onProgress) => {
  const bySize = new Map();
  for (const file of files) {
    if (!bySize.has(file.size)) bySize.set(file.size, []);
    bySize.get(file.size).push(file);
  }

  const groups = [];
  let done = 0;
  for (const [size, sameSize] of bySize) {
    if (sameSize.length < 2 || size === 0) continue;
    const byPartial = new Map();
    for (const file of sameSize) {
      try {
        const key = partialHash(file.path, file.size);
        if (!byPartial.has(key)) byPartial.set(key, []);
        byPartial.get(key).push(file);
      } catch {
        // fichier illisible : traité par l'analyse « suspects »
      }
    }
    for (const candidates of byPartial.values()) {
      if (candidates.length < 2) continue;
      const byFull = new Map();
      for (const file of candidates) {
        try {
          const key = await fullHash(file.path);
          if (!byFull.has(key)) byFull.set(key, []);
          byFull.get(key).push(file);
        } catch {
          // illisible : ignoré ici
        }
      }
      for (const [hash, identical] of byFull) {
        if (identical.length >= 2) {
          groups.push({ hash, size, files: identical });
        }
      }
    }
    done += 1;
    if (onProgress) onProgress(done, bySize.size);
  }
  groups.sort((a, b) => b.size * b.files.length - a.size * a.files.length);
  return groups;
};

module.exports = { findDuplicates, partialHash, fullHash };
