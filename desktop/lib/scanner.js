// desktop/lib/scanner.js — parcours récursif de la bibliothèque (§4.3).
// Logique Node PURE (aucune dépendance, testable sans Electron).
"use strict";
const fs = require("fs");
const path = require("path");

// Extensions audio reconnues (alignées sur la version web /library).
const AUDIO_EXTS = new Set([".mp3", ".wav", ".flac", ".aiff", ".aif", ".ogg", ".m4a", ".aac", ".wma"]);

// Dossiers ignorés (systèmes, poubelles, caches).
const SKIP_DIRS = new Set(["node_modules", ".git", "$RECYCLE.BIN", "System Volume Information", ".Trash"]);

/**
 * Parcourt récursivement `root` et retourne les fichiers audio :
 * { path (absolu), rel, name, ext, size, mtimeMs }.
 * `onProgress(count)` est appelé régulièrement (facultatif).
 */
const scanLibrary = (root, onProgress) => {
  const files = [];
  let visited = 0;
  const walk = (dir) => {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return; // dossier illisible : ignoré, jamais bloquant
    }
    for (const entry of entries) {
      if (entry.name.startsWith(".")) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name)) walk(full);
        continue;
      }
      const ext = path.extname(entry.name).toLowerCase();
      if (!AUDIO_EXTS.has(ext)) continue;
      let stat;
      try {
        stat = fs.statSync(full);
      } catch {
        continue;
      }
      files.push({
        path: full,
        rel: path.relative(root, full).split(path.sep).join("/"),
        name: entry.name,
        ext,
        size: stat.size,
        mtimeMs: stat.mtimeMs,
      });
      visited += 1;
      if (onProgress && visited % 50 === 0) onProgress(visited);
    }
  };
  walk(root);
  return files;
};

/** Un chemin est-il bien contenu dans la racine choisie ? (garde IPC) */
const isInside = (root, target) => {
  const rel = path.relative(path.resolve(root), path.resolve(target));
  return rel !== "" && !rel.startsWith("..") && !path.isAbsolute(rel);
};

module.exports = { scanLibrary, isInside, AUDIO_EXTS };
