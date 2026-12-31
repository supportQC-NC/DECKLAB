// desktop/main.js — Music Library Manager DeckLab (§4.3, DEC-093).
// Processus principal Electron : fenêtre + IPC vers la logique lib/.
// Sécurité : contextIsolation + sandbox renderer, AUCUN accès Node côté
// interface — chaque opération disque passe par un canal IPC validé, et
// toute lecture de fichier est refusée hors de la bibliothèque choisie.
// Exécution 100 % locale : l'application ne fait AUCUNE requête réseau.
"use strict";
const { app, BrowserWindow, dialog, ipcMain, shell } = require("electron");
const fs = require("fs");
const path = require("path");
const { scanLibrary, isInside } = require("./lib/scanner");
const { findDuplicates } = require("./lib/duplicates");
const { findSuspicious } = require("./lib/suspicious");
const { buildPlan, applyPlan, undoLast } = require("./lib/organizer");
const { buildM3u, buildCsv, buildRekordboxXml, buildSeratoCrate } = require("./lib/exporters");
const { readMetadata } = require("./lib/metadata");
const { backupLibrary } = require("./lib/backup");

let win = null;
// État serveur du processus principal : racine choisie + derniers scans.
const state = { root: null, files: [], watcher: null, watchDir: null };

const createWindow = () => {
  win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 980,
    minHeight: 640,
    backgroundColor: "#06040b",
    title: "DeckLab Library Manager",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  win.removeMenu();
  win.loadFile(path.join(__dirname, "renderer", "index.html"));
};

app.whenReady().then(createWindow);
app.on("window-all-closed", () => app.quit());

const send = (channel, payload) => {
  if (win && !win.isDestroyed()) win.webContents.send(channel, payload);
};

// ===== Sélection et scan =====

ipcMain.handle("dialog:selectFolder", async (event, title) => {
  const result = await dialog.showOpenDialog(win, {
    title: title || "Choisir un dossier",
    properties: ["openDirectory"],
  });
  return result.canceled ? null : result.filePaths[0];
});

ipcMain.handle("library:scan", async (event, root) => {
  if (!root || !fs.existsSync(root)) throw new Error("Dossier introuvable");
  state.root = path.resolve(root);
  state.files = scanLibrary(state.root, (count) => send("library:scanProgress", count));
  return { root: state.root, files: state.files };
});

// Lecture des tags, par lots (progression émise).
ipcMain.handle("library:readTags", async () => {
  const rows = [];
  for (let i = 0; i < state.files.length; i++) {
    const file = state.files[i];
    const tags = await readMetadata(file.path, file.name);
    rows.push({ rel: file.rel, tags, duration: tags.duration });
    if (i % 10 === 0) send("library:tagsProgress", { done: i + 1, total: state.files.length });
  }
  return rows;
});

// Lecture BINAIRE d'un fichier POUR L'ANALYSE AUDIO (BPM/clé côté
// renderer, via Web Audio) — chemin validé dans la bibliothèque.
ipcMain.handle("file:read", async (event, filePath) => {
  if (!state.root || !isInside(state.root, filePath)) {
    throw new Error("Lecture refusée hors de la bibliothèque");
  }
  const stat = fs.statSync(filePath);
  if (stat.size > 200 * 1024 * 1024) throw new Error("Fichier trop volumineux (200 Mo max)");
  return fs.readFileSync(filePath);
});

// ===== Doublons & suspects =====

ipcMain.handle("library:duplicates", async () => {
  const groups = await findDuplicates(state.files, (done, total) =>
    send("library:dupProgress", { done, total })
  );
  return groups.map((group) => ({
    hash: group.hash,
    size: group.size,
    files: group.files.map((f) => ({ rel: f.rel, path: f.path, size: f.size })),
  }));
});

ipcMain.handle("library:suspicious", async () => {
  return findSuspicious(state.files).map((item) => ({
    rel: item.file.rel,
    size: item.file.size,
    reasons: item.reasons,
  }));
});

// Afficher un fichier dans l'explorateur (jamais l'exécuter).
ipcMain.handle("file:reveal", async (event, filePath) => {
  if (!state.root || !isInside(state.root, filePath)) return;
  shell.showItemInFolder(filePath);
});

// ===== Organisation =====

ipcMain.handle("organize:plan", async (event, { rows, mode }) => {
  // rows = [{ rel, tags, key }] côté renderer → réassociés aux chemins scannés.
  const byRel = new Map(state.files.map((f) => [f.rel, f]));
  const enriched = rows
    .map((row) => {
      const file = byRel.get(row.rel);
      return file ? { ...file, tags: row.tags, key: row.key } : null;
    })
    .filter(Boolean);
  const plan = buildPlan(state.root, enriched, mode);
  return plan.map((move) => ({
    fromRel: path.relative(state.root, move.from).split(path.sep).join("/"),
    toRel: path.relative(state.root, move.to).split(path.sep).join("/"),
    from: move.from,
    to: move.to,
  }));
});

ipcMain.handle("organize:apply", async (event, plan) => {
  for (const move of plan) {
    if (!isInside(state.root, move.from) || !isInside(state.root, move.to)) {
      throw new Error("Plan invalide (chemin hors bibliothèque)");
    }
  }
  const result = applyPlan(state.root, plan);
  // Re-scan après déplacement pour garder l'état cohérent.
  state.files = scanLibrary(state.root);
  return { ...result, files: state.files };
});

ipcMain.handle("organize:undo", async () => {
  const result = undoLast(state.root);
  state.files = scanLibrary(state.root);
  return { ...result, files: state.files };
});

// ===== Exports =====

const EXPORTERS = {
  m3u: { build: buildM3u, name: "decklab-bibliotheque.m3u8", filters: [{ name: "Playlist", extensions: ["m3u8"] }] },
  csv: { build: buildCsv, name: "decklab-bibliotheque.csv", filters: [{ name: "CSV", extensions: ["csv"] }] },
  rekordbox: { build: buildRekordboxXml, name: "decklab-rekordbox.xml", filters: [{ name: "Rekordbox XML", extensions: ["xml"] }] },
};

ipcMain.handle("export:save", async (event, { kind, rows }) => {
  const byRel = new Map(state.files.map((f) => [f.rel, f]));
  const enriched = rows
    .map((row) => {
      const file = byRel.get(row.rel);
      return file
        ? { ...file, tags: row.tags, key: row.key, bpm: row.bpm, duration: row.duration }
        : null;
    })
    .filter(Boolean);

  if (kind === "serato") {
    const result = await dialog.showSaveDialog(win, {
      defaultPath: "DeckLab.crate",
      filters: [{ name: "Serato crate", extensions: ["crate"] }],
    });
    if (result.canceled) return { saved: false };
    fs.writeFileSync(result.filePath, buildSeratoCrate(enriched.map((f) => f.path)));
    return { saved: true, path: result.filePath };
  }

  const exporter = EXPORTERS[kind];
  if (!exporter) throw new Error("Export inconnu");
  const result = await dialog.showSaveDialog(win, {
    defaultPath: exporter.name,
    filters: exporter.filters,
  });
  if (result.canceled) return { saved: false };
  fs.writeFileSync(result.filePath, exporter.build(enriched), "utf8");
  return { saved: true, path: result.filePath };
});

// ===== Surveillance du dossier de téléchargements =====

ipcMain.handle("watch:start", async (event, dir) => {
  if (!dir || !fs.existsSync(dir)) throw new Error("Dossier introuvable");
  if (state.watcher) state.watcher.close();
  state.watchDir = path.resolve(dir);
  state.watcher = fs.watch(state.watchDir, (eventType, fileName) => {
    if (!fileName) return;
    const ext = path.extname(fileName).toLowerCase();
    if (![".mp3", ".wav", ".flac", ".aiff", ".aif", ".ogg", ".m4a", ".aac"].includes(ext)) return;
    const full = path.join(state.watchDir, fileName);
    // Petit délai : le fichier peut être en cours d'écriture.
    setTimeout(() => {
      try {
        const stat = fs.statSync(full);
        if (stat.isFile() && stat.size > 0) {
          send("watch:newFile", { name: fileName, path: full, size: stat.size });
        }
      } catch {
        // disparu entre-temps : rien à signaler
      }
    }, 1500);
  });
  return { watching: state.watchDir };
});

ipcMain.handle("watch:stop", async () => {
  if (state.watcher) state.watcher.close();
  state.watcher = null;
  state.watchDir = null;
  return { watching: null };
});

// Déplacer un fichier surveillé VERS la bibliothèque (jamais l'inverse).
ipcMain.handle("watch:moveToLibrary", async (event, filePath) => {
  if (!state.root) throw new Error("Choisissez d'abord votre bibliothèque");
  if (!state.watchDir || !isInside(state.watchDir, filePath)) {
    throw new Error("Fichier hors du dossier surveillé");
  }
  const target = path.join(state.root, path.basename(filePath));
  if (fs.existsSync(target)) throw new Error("Un fichier du même nom existe déjà dans la bibliothèque");
  fs.renameSync(filePath, target);
  state.files = scanLibrary(state.root);
  return { moved: target, files: state.files };
});

// ===== Sauvegarde =====

ipcMain.handle("backup:run", async (event, destRoot) => {
  if (!state.root || !state.files.length) throw new Error("Scannez d'abord votre bibliothèque");
  return backupLibrary(state.root, destRoot, state.files, (done, total) =>
    send("backup:progress", { done, total })
  );
});
