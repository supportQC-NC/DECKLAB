// desktop/lib/metadata.js — lecture des métadonnées (§4.3).
// Utilise music-metadata (pure JS) quand il est installé ; sinon repli sur
// l'analyse du nom de fichier « Artiste - Titre » — l'application reste
// utilisable même sans la dépendance (et les tests tournent sans install).
"use strict";

let mmPromise = null;
const loadMusicMetadata = () => {
  if (!mmPromise) {
    mmPromise = import("music-metadata").catch(() => null);
  }
  return mmPromise;
};

/** Devine artiste/titre depuis « Artiste - Titre.ext ». */
const tagsFromFilename = (name) => {
  const base = name.replace(/\.[^.]+$/, "");
  const parts = base.split(" - ");
  if (parts.length >= 2) {
    return { artist: parts[0].trim(), title: parts.slice(1).join(" - ").trim() };
  }
  return { artist: "", title: base.trim() };
};

/**
 * Lit les tags d'un fichier : { artist, title, album, genre, year, bpm,
 * key, duration, source: "tags"|"filename" }.
 */
const readMetadata = async (filePath, fileName) => {
  const mm = await loadMusicMetadata();
  if (mm) {
    try {
      const parsed = await mm.parseFile(filePath, { duration: true, skipCovers: true });
      const common = parsed.common || {};
      const fallback = tagsFromFilename(fileName);
      return {
        artist: common.artist || fallback.artist,
        title: common.title || fallback.title,
        album: common.album || "",
        genre: (common.genre && common.genre[0]) || "",
        year: common.year || "",
        bpm: common.bpm ? Math.round(common.bpm) : "",
        key: common.key || "",
        duration: parsed.format && parsed.format.duration ? parsed.format.duration : 0,
        source: "tags",
      };
    } catch {
      // fichier illisible par le parseur : repli nom de fichier
    }
  }
  return { ...tagsFromFilename(fileName), album: "", genre: "", year: "", bpm: "", key: "", duration: 0, source: "filename" };
};

module.exports = { readMetadata, tagsFromFilename };
