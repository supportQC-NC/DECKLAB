// desktop/lib/organizer.js — organisation automatique et renommage (§4.3).
// Principe NON NÉGOCIABLE (CLAUDE.md §13, protection contre les
// suppressions) : d'abord un PLAN (dry-run) présenté à l'utilisateur, puis
// application par RENOMMAGE/DÉPLACEMENT uniquement (jamais de suppression),
// avec un journal `.decklab-journal.json` écrit dans la bibliothèque qui
// permet d'ANNULER l'opération.
"use strict";
const fs = require("fs");
const path = require("path");

const JOURNAL = ".decklab-journal.json";

// Caractères interdits dans un nom Windows.
const FORBIDDEN = new Set(["<", ">", ":", '"', "/", "\\", "|", "?", "*"]);

// Nettoie un segment de nom de fichier/dossier (Windows-safe) : caractères
// interdits et codes de contrôle remplacés par des espaces, espaces
// multiples repliés, points/espaces finaux retirés.
const cleanSegment = (value, fallback = "Inconnu") => {
  let out = "";
  for (const ch of String(value || "")) {
    out += FORBIDDEN.has(ch) || ch.charCodeAt(0) < 32 ? " " : ch;
  }
  const cleaned = out.replace(/\s+/g, " ").trim().replace(/[. ]+$/, "");
  return cleaned || fallback;
};

/**
 * Construit le plan de rangement. `mode` :
 *  - "artist"       → Artiste/Fichier
 *  - "artist-album" → Artiste/Album/Fichier
 *  - "key"          → Clé Camelot/Fichier (ex. 8A/)
 *  - "rename"       → même dossier, nom « Artiste - Titre.ext »
 * `rows` : [{ path, rel, name, ext, tags: {artist,title,album}, key }].
 * Retourne [{ from, to }] (chemins absolus) SANS rien toucher.
 */
const buildPlan = (root, rows, mode) => {
  const plan = [];
  const taken = new Set();
  for (const row of rows) {
    const artist = cleanSegment(row.tags && row.tags.artist, "Artiste inconnu");
    const album = cleanSegment(row.tags && row.tags.album, "Album inconnu");
    const title = cleanSegment(
      (row.tags && row.tags.title) || row.name.replace(/\.[^.]+$/, "")
    );
    let targetDir;
    let targetName = row.name;

    if (mode === "artist") targetDir = path.join(root, artist);
    else if (mode === "artist-album") targetDir = path.join(root, artist, album);
    else if (mode === "key") targetDir = path.join(root, cleanSegment(row.key, "Clé inconnue"));
    else if (mode === "rename") {
      targetDir = path.dirname(row.path);
      targetName = `${row.tags && row.tags.artist ? `${artist} - ` : ""}${title}${row.ext}`;
    } else {
      continue;
    }

    let to = path.join(targetDir, targetName);
    // Collision : suffixe (2), (3)… — on ne remplace JAMAIS un fichier.
    let counter = 2;
    while (taken.has(to.toLowerCase()) || (to !== row.path && fs.existsSync(to))) {
      const base = targetName.replace(/\.[^.]+$/, "");
      to = path.join(targetDir, `${base} (${counter})${row.ext}`);
      counter += 1;
    }
    taken.add(to.toLowerCase());
    if (path.resolve(to) !== path.resolve(row.path)) {
      plan.push({ from: row.path, to });
    }
  }
  return plan;
};

/** Applique un plan : crée les dossiers, déplace, journalise. */
const applyPlan = (root, plan) => {
  const done = [];
  const errors = [];
  for (const move of plan) {
    try {
      fs.mkdirSync(path.dirname(move.to), { recursive: true });
      fs.renameSync(move.from, move.to);
      done.push(move);
    } catch (error) {
      errors.push({ from: move.from, to: move.to, error: error.message });
    }
  }
  // Journal cumulatif : chaque application ajoute une entrée datée.
  const journalPath = path.join(root, JOURNAL);
  let journal = [];
  try {
    journal = JSON.parse(fs.readFileSync(journalPath, "utf8"));
  } catch {
    journal = [];
  }
  journal.push({ at: new Date().toISOString(), moves: done });
  fs.writeFileSync(journalPath, JSON.stringify(journal, null, 2), "utf8");
  return { done: done.length, errors };
};

/** Annule la DERNIÈRE application journalisée (déplacements inversés). */
const undoLast = (root) => {
  const journalPath = path.join(root, JOURNAL);
  let journal;
  try {
    journal = JSON.parse(fs.readFileSync(journalPath, "utf8"));
  } catch {
    return { done: 0, errors: [], message: "Aucun journal trouvé" };
  }
  const last = journal.pop();
  if (!last) return { done: 0, errors: [], message: "Rien à annuler" };
  const errors = [];
  let done = 0;
  for (const move of [...last.moves].reverse()) {
    try {
      fs.mkdirSync(path.dirname(move.from), { recursive: true });
      fs.renameSync(move.to, move.from);
      done += 1;
    } catch (error) {
      errors.push({ from: move.from, to: move.to, error: error.message });
    }
  }
  fs.writeFileSync(journalPath, JSON.stringify(journal, null, 2), "utf8");
  return { done, errors };
};

module.exports = { buildPlan, applyPlan, undoLast, cleanSegment, JOURNAL };
