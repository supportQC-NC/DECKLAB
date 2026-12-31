// desktop/renderer/app.js — interface du Library Manager (DEC-093).
// Toute opération disque passe par window.decklab (préload) ; l'analyse
// BPM/clé tourne ICI via Web Audio (fichiers lus par IPC, jamais de réseau).
import { detectBpm, detectKey, decodeAudio } from "./analysis.js";

const api = window.decklab;

// ===== i18n FR/EN (CLAUDE.md §12) =====
const I18N = {
  fr: {
    appName: "Library Manager", noLibrary: "Aucune bibliothèque choisie", choose: "Choisir ma bibliothèque…",
    tabLibrary: "Bibliothèque", tabDuplicates: "Doublons", tabSuspicious: "Suspects", tabOrganize: "Rangement",
    tabExports: "Exports", tabWatch: "Surveillance", tabBackup: "Sauvegarde",
    analyze: "Analyser BPM / clé manquants", search: "Rechercher…",
    colFile: "Fichier", colArtist: "Artiste", colTitle: "Titre", colKey: "Clé", colDuration: "Durée", colSize: "Taille",
    dupHint: "Doublons stricts (contenu identique octet à octet). Rien n'est supprimé automatiquement : ouvrez chaque fichier dans l'explorateur et décidez.",
    dupRun: "Chercher les doublons",
    susHint: "Fichiers vides, tronqués, à l'entête incohérente ou déguisés. Signalés seulement — rien n'est exécuté ni supprimé.",
    susRun: "Analyser les fichiers",
    orgArtist: "Dossiers par artiste", orgArtistAlbum: "Artiste / Album", orgKey: "Dossiers par clé Camelot", orgRename: "Renommer « Artiste - Titre »",
    orgPlan: "Préparer le plan", orgApply: "Appliquer", orgUndo: "Annuler la dernière opération",
    orgHint: "Déplacements et renommages UNIQUEMENT — jamais de suppression. Chaque application est journalisée dans la bibliothèque (.decklab-journal.json) et annulable.",
    orgFrom: "Avant", orgTo: "Après",
    expHint: "Exports calculés depuis la bibliothèque scannée (tags + analyses incluses).",
    seratoHint: "Serato : placez le .crate dans _Serato_/Subcrates/ du volume où vit votre musique.",
    watchPick: "Surveiller un dossier…", watchStop: "Arrêter",
    watchHint: "Les nouveaux fichiers audio détectés (téléchargements) apparaissent ici — déplacez-les vers la bibliothèque en un clic.",
    bakRun: "Sauvegarder la bibliothèque vers…",
    bakHint: "Copie additive : fichiers copiés vers la destination, jamais rien de supprimé. Les fichiers déjà copiés (même taille) sont ignorés — relancez quand vous voulez.",
    footLocal: "100 % local — vos fichiers ne quittent jamais cette machine.",
    scanning: "Scan en cours…", scanned: (n) => `${n} fichiers audio trouvés — lecture des tags…`,
    tagsProgress: (d, t) => `Tags : ${d}/${t}…`, ready: (n) => `Bibliothèque prête : ${n} fichiers.`,
    statsLine: (n, size, missing) => `${n} fichiers · ${size} · BPM/clé manquants : ${missing}`,
    analyzing: (d, t, name) => `Analyse ${d}/${t} : ${name}`, analyzed: (n) => `Analyse terminée (${n} fichiers).`,
    dupSearching: (d, t) => `Comparaison ${d}/${t}…`, dupNone: "Aucun doublon strict trouvé 🎉", dupGroup: (n, size) => `${n} copies · ${size}`,
    reveal: "Afficher dans l'explorateur", susNone: "Rien de suspect 🎉",
    planNone: "Rien à déplacer : tout est déjà rangé selon ce mode.", planCount: (n) => `${n} déplacement(s) prévus — vérifiez puis appliquez.`,
    confirmApply: (n) => `Appliquer ${n} déplacement(s) ? L'opération est journalisée et annulable.`,
    applied: (n) => `${n} fichier(s) déplacé(s). Journal mis à jour.`, undone: (n) => `${n} déplacement(s) annulé(s).`,
    exported: (p) => `Export enregistré : ${p}`, watchNone: "Aucun nouveau fichier détecté pour le moment.",
    moveToLib: "Déplacer vers la bibliothèque", moved: (p) => `Déplacé dans la bibliothèque : ${p}`,
    watching: (d) => `Surveillance active : ${d}`,
    bakProgress: (d, t) => `Sauvegarde ${d}/${t}…`,
    bakDone: (c, s, e) => `Sauvegarde terminée : ${c} copié(s), ${s} déjà à jour, ${e} erreur(s).`,
    needRoot: "Choisissez d'abord votre bibliothèque.",
    reasons: { empty: "vide", tiny: "minuscule", double_extension: "double extension", bad_header: "entête incohérente", executable_disguised: "exécutable déguisé", unreadable: "illisible" },
  },
  en: {
    appName: "Library Manager", noLibrary: "No library selected", choose: "Choose my library…",
    tabLibrary: "Library", tabDuplicates: "Duplicates", tabSuspicious: "Suspicious", tabOrganize: "Organize",
    tabExports: "Exports", tabWatch: "Watch", tabBackup: "Backup",
    analyze: "Analyze missing BPM / key", search: "Search…",
    colFile: "File", colArtist: "Artist", colTitle: "Title", colKey: "Key", colDuration: "Length", colSize: "Size",
    dupHint: "Strict duplicates (byte-identical content). Nothing is deleted automatically: reveal each file and decide.",
    dupRun: "Find duplicates",
    susHint: "Empty, truncated, header-mismatched or disguised files. Flagged only — nothing is executed or deleted.",
    susRun: "Analyze files",
    orgArtist: "Folders by artist", orgArtistAlbum: "Artist / Album", orgKey: "Folders by Camelot key", orgRename: "Rename “Artist - Title”",
    orgPlan: "Build the plan", orgApply: "Apply", orgUndo: "Undo last operation",
    orgHint: "Moves and renames ONLY — never deletion. Each run is journaled in the library (.decklab-journal.json) and can be undone.",
    orgFrom: "Before", orgTo: "After",
    expHint: "Exports computed from the scanned library (tags + analyses included).",
    seratoHint: "Serato: drop the .crate into _Serato_/Subcrates/ on the drive holding your music.",
    watchPick: "Watch a folder…", watchStop: "Stop",
    watchHint: "Newly detected audio files (downloads) appear here — move them into your library in one click.",
    bakRun: "Back up the library to…",
    bakHint: "Additive copy: files are copied to the destination, nothing is ever deleted. Already-copied files (same size) are skipped — run it anytime.",
    footLocal: "100% local — your files never leave this machine.",
    scanning: "Scanning…", scanned: (n) => `${n} audio files found — reading tags…`,
    tagsProgress: (d, t) => `Tags: ${d}/${t}…`, ready: (n) => `Library ready: ${n} files.`,
    statsLine: (n, size, missing) => `${n} files · ${size} · missing BPM/key: ${missing}`,
    analyzing: (d, t, name) => `Analyzing ${d}/${t}: ${name}`, analyzed: (n) => `Analysis done (${n} files).`,
    dupSearching: (d, t) => `Comparing ${d}/${t}…`, dupNone: "No strict duplicates found 🎉", dupGroup: (n, size) => `${n} copies · ${size}`,
    reveal: "Reveal in Explorer", susNone: "Nothing suspicious 🎉",
    planNone: "Nothing to move: everything already matches this layout.", planCount: (n) => `${n} move(s) planned — review then apply.`,
    confirmApply: (n) => `Apply ${n} move(s)? The run is journaled and can be undone.`,
    applied: (n) => `${n} file(s) moved. Journal updated.`, undone: (n) => `${n} move(s) undone.`,
    exported: (p) => `Export saved: ${p}`, watchNone: "No new file detected yet.",
    moveToLib: "Move to library", moved: (p) => `Moved into the library: ${p}`,
    watching: (d) => `Watching: ${d}`,
    bakProgress: (d, t) => `Backing up ${d}/${t}…`,
    bakDone: (c, s, e) => `Backup done: ${c} copied, ${s} up to date, ${e} error(s).`,
    needRoot: "Choose your library first.",
    reasons: { empty: "empty", tiny: "tiny", double_extension: "double extension", bad_header: "bad header", executable_disguised: "disguised executable", unreadable: "unreadable" },
  },
};
let lang = "fr";
const t = (key, ...args) => {
  const value = I18N[lang][key];
  return typeof value === "function" ? value(...args) : value || key;
};
const applyI18n = () => {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const value = I18N[lang][el.dataset.i18n];
    if (typeof value === "string") el.textContent = value;
  });
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
    const value = I18N[lang][el.dataset.i18nPh];
    if (typeof value === "string") el.placeholder = value;
  });
  document.getElementById("langToggle").textContent = lang === "fr" ? "EN" : "FR";
};

// ===== État =====
const state = { root: null, rows: [], plan: [] };
const $ = (id) => document.getElementById(id);
const status = (text) => { $("status").textContent = text || ""; };
const fmtSize = (bytes) => {
  if (bytes > 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024 / 1024).toFixed(1)} Go`;
  if (bytes > 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} Mo`;
  return `${Math.round(bytes / 1024)} Ko`;
};
const fmtDuration = (seconds) => {
  if (!seconds) return "";
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
};
const esc = (value) => String(value == null ? "" : value)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const setEnabled = (ready) => {
  ["analyzeMissing", "runDuplicates", "runSuspicious", "buildPlan", "runBackup"].forEach((id) => {
    $(id).disabled = !ready;
  });
  document.querySelectorAll(".export").forEach((btn) => { btn.disabled = !ready; });
};

// ===== Onglets =====
$("tabs").addEventListener("click", (event) => {
  const tab = event.target.closest(".tab");
  if (!tab) return;
  document.querySelectorAll(".tab").forEach((el) => el.classList.toggle("is-active", el === tab));
  document.querySelectorAll(".panel").forEach((el) =>
    el.classList.toggle("is-active", el.id === `panel-${tab.dataset.tab}`)
  );
});

$("langToggle").addEventListener("click", () => {
  lang = lang === "fr" ? "en" : "fr";
  applyI18n();
  renderLibrary();
});

// ===== Scan + tags =====
api.onScanProgress((count) => status(`${t("scanning")} ${count}`));
api.onTagsProgress(({ done, total }) => status(t("tagsProgress", done, total)));

$("pickRoot").addEventListener("click", async () => {
  const folder = await api.selectFolder(t("choose"));
  if (!folder) return;
  status(t("scanning"));
  const { root, files } = await api.scan(folder);
  state.root = root;
  $("rootLabel").textContent = root;
  status(t("scanned", files.length));
  const tagRows = await api.readTags();
  const tagsByRel = new Map(tagRows.map((row) => [row.rel, row]));
  state.rows = files.map((file) => {
    const info = tagsByRel.get(file.rel);
    return {
      ...file,
      tags: info ? info.tags : {},
      duration: info ? info.duration : 0,
      bpm: info && info.tags.bpm ? info.tags.bpm : "",
      key: info && info.tags.key ? normalizeKey(info.tags.key) : "",
    };
  });
  status(t("ready", state.rows.length));
  setEnabled(true);
  renderLibrary();
});

// Tags « key » hétérogènes (8A, Am, 5d…) : on garde tel quel si Camelot,
// sinon vide (l'analyse pourra la calculer).
const normalizeKey = (value) => (/^\d{1,2}[AB]$/i.test(String(value).trim()) ? String(value).trim().toUpperCase() : "");

// ===== Table bibliothèque =====
const renderLibrary = () => {
  const query = $("librarySearch").value.trim().toLowerCase();
  const rows = state.rows.filter((row) => {
    if (!query) return true;
    return [row.name, row.tags.artist, row.tags.title, row.tags.album]
      .join(" ").toLowerCase().includes(query);
  });
  $("libraryBody").innerHTML = rows
    .slice(0, 2000)
    .map(
      (row) => `<tr>
        <td title="${esc(row.rel)}">${esc(row.name)}</td>
        <td>${esc(row.tags.artist)}</td>
        <td>${esc(row.tags.title)}</td>
        <td class="num">${esc(row.bpm)}</td>
        <td class="num">${esc(row.key)}</td>
        <td class="num">${fmtDuration(row.duration)}</td>
        <td class="num">${fmtSize(row.size)}</td>
      </tr>`
    )
    .join("");
  const totalSize = state.rows.reduce((sum, row) => sum + row.size, 0);
  const missing = state.rows.filter((row) => !row.bpm || !row.key).length;
  $("libStats").innerHTML = state.rows.length
    ? `<strong>${t("statsLine", state.rows.length, fmtSize(totalSize), missing)}</strong>`
    : "";
};
$("librarySearch").addEventListener("input", renderLibrary);

// ===== Analyse BPM / clé (Web Audio, séquentielle) =====
$("analyzeMissing").addEventListener("click", async () => {
  const targets = state.rows.filter((row) => !row.bpm || !row.key);
  $("analyzeMissing").disabled = true;
  let done = 0;
  for (const row of targets) {
    done += 1;
    status(t("analyzing", done, targets.length, row.name));
    try {
      const bytes = await api.readFile(row.path);
      const buffer = await decodeAudio(new Uint8Array(bytes));
      if (!row.bpm) {
        const bpm = await detectBpm(buffer);
        if (bpm) row.bpm = bpm.bpm;
      }
      if (!row.key) {
        const key = detectKey(buffer);
        if (key) row.key = key.camelot;
      }
      if (!row.duration) row.duration = buffer.duration;
    } catch {
      // fichier indécodable : il apparaîtra dans « Suspects »
    }
    if (done % 5 === 0) renderLibrary();
  }
  renderLibrary();
  status(t("analyzed", targets.length));
  $("analyzeMissing").disabled = false;
});

// ===== Doublons =====
api.onDupProgress(({ done, total }) => status(t("dupSearching", done, total)));
$("runDuplicates").addEventListener("click", async () => {
  $("runDuplicates").disabled = true;
  const groups = await api.duplicates();
  status("");
  $("dupResults").innerHTML = groups.length
    ? groups
        .map(
          (group) => `<div class="card">
            <h4>${t("dupGroup", group.files.length, fmtSize(group.size))}</h4>
            ${group.files
              .map(
                (file) => `<div class="file"><span>${esc(file.rel)}</span>
                  <button class="btn btn-ghost reveal" data-path="${esc(file.path)}">${t("reveal")}</button></div>`
              )
              .join("")}
          </div>`
        )
        .join("")
    : `<p class="hint">${t("dupNone")}</p>`;
  $("runDuplicates").disabled = false;
});

// ===== Suspects =====
$("runSuspicious").addEventListener("click", async () => {
  const flagged = await api.suspicious();
  $("susResults").innerHTML = flagged.length
    ? flagged
        .map(
          (item) => `<div class="card">
            <div class="file"><span>
              ${item.reasons
                .map((reason) => `<span class="badge ${reason === "executable_disguised" ? "red" : ""}">${t("reasons")[reason] || reason}</span>`)
                .join("")}
              ${esc(item.rel)} · ${fmtSize(item.size)}</span></div>
          </div>`
        )
        .join("")
    : `<p class="hint">${t("susNone")}</p>`;
});

// Révéler dans l'explorateur (délégué).
document.addEventListener("click", (event) => {
  const button = event.target.closest(".reveal");
  if (button) api.reveal(button.dataset.path);
});

// ===== Rangement =====
$("buildPlan").addEventListener("click", async () => {
  const mode = $("organizeMode").value;
  const payload = state.rows.map((row) => ({ rel: row.rel, tags: row.tags, key: row.key }));
  state.plan = await api.organizePlan({ rows: payload, mode });
  $("planBody").innerHTML = state.plan
    .slice(0, 1000)
    .map((move) => `<tr><td>${esc(move.fromRel)}</td><td>${esc(move.toRel)}</td></tr>`)
    .join("");
  status(state.plan.length ? t("planCount", state.plan.length) : t("planNone"));
  $("applyPlan").disabled = !state.plan.length;
  $("undoPlan").disabled = false;
});

$("applyPlan").addEventListener("click", async () => {
  if (!state.plan.length) return;
  if (!window.confirm(t("confirmApply", state.plan.length))) return;
  const result = await api.organizeApply(state.plan.map(({ from, to }) => ({ from, to })));
  status(t("applied", result.done) + (result.errors.length ? ` · ${result.errors.length} erreur(s)` : ""));
  state.plan = [];
  $("planBody").innerHTML = "";
  $("applyPlan").disabled = true;
  await refreshAfterMove();
});

$("undoPlan").addEventListener("click", async () => {
  const result = await api.organizeUndo();
  status(t("undone", result.done));
  await refreshAfterMove();
});

const refreshAfterMove = async () => {
  if (!state.root) return;
  const { files } = await api.scan(state.root);
  const tagRows = await api.readTags();
  const tagsByRel = new Map(tagRows.map((row) => [row.rel, row]));
  const oldByName = new Map(state.rows.map((row) => [row.name + row.size, row]));
  state.rows = files.map((file) => {
    const info = tagsByRel.get(file.rel);
    const previous = oldByName.get(file.name + file.size);
    return {
      ...file,
      tags: info ? info.tags : {},
      duration: (info && info.duration) || (previous && previous.duration) || 0,
      bpm: (previous && previous.bpm) || (info && info.tags.bpm) || "",
      key: (previous && previous.key) || (info && info.tags.key ? normalizeKey(info.tags.key) : ""),
    };
  });
  renderLibrary();
};

// ===== Exports =====
document.querySelectorAll(".export").forEach((button) => {
  button.addEventListener("click", async () => {
    const payload = state.rows.map((row) => ({
      rel: row.rel, tags: row.tags, key: row.key, bpm: row.bpm, duration: row.duration,
    }));
    const result = await api.exportSave({ kind: button.dataset.kind, rows: payload });
    if (result.saved) status(t("exported", result.path));
  });
});

// ===== Surveillance =====
api.onNewFile((file) => {
  const container = $("watchResults");
  if (container.querySelector(".hint")) container.innerHTML = "";
  const card = document.createElement("div");
  card.className = "card";
  card.innerHTML = `<div class="file"><span>${esc(file.name)} · ${fmtSize(file.size)}</span>
    <button class="btn btn-secondary move-lib" data-path="${esc(file.path)}">${t("moveToLib")}</button></div>`;
  container.prepend(card);
});

document.addEventListener("click", async (event) => {
  const button = event.target.closest(".move-lib");
  if (!button) return;
  try {
    const result = await api.watchMove(button.dataset.path);
    status(t("moved", result.moved));
    button.closest(".card").remove();
    await refreshAfterMove();
  } catch (error) {
    status(error.message);
  }
});

$("pickWatch").addEventListener("click", async () => {
  const folder = await api.selectFolder(t("watchPick"));
  if (!folder) return;
  const result = await api.watchStart(folder);
  $("watchLabel").textContent = t("watching", result.watching);
  $("stopWatch").disabled = false;
  $("watchResults").innerHTML = `<p class="hint">${t("watchNone")}</p>`;
});

$("stopWatch").addEventListener("click", async () => {
  await api.watchStop();
  $("watchLabel").textContent = "";
  $("stopWatch").disabled = true;
});

// ===== Sauvegarde =====
api.onBackupProgress(({ done, total }) => status(t("bakProgress", done, total)));
$("runBackup").addEventListener("click", async () => {
  if (!state.root) return status(t("needRoot"));
  const dest = await api.selectFolder(t("bakRun"));
  if (!dest) return;
  $("runBackup").disabled = true;
  try {
    const result = await api.backupRun(dest);
    $("backupResult").textContent = t("bakDone", result.copied, result.skipped, result.errors.length);
    status("");
  } catch (error) {
    $("backupResult").textContent = error.message;
  }
  $("runBackup").disabled = false;
});

applyI18n();
