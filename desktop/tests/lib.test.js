// desktop/tests/lib.test.js — logique du Library Manager (DEC-093).
// Tourne avec `node --test` SANS Electron ni dépendance installée :
// bibliothèque de test créée dans un dossier temporaire, détruite à la fin.
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");

const { scanLibrary, isInside } = require("../lib/scanner");
const { findDuplicates } = require("../lib/duplicates");
const { findSuspicious } = require("../lib/suspicious");
const { buildPlan, applyPlan, undoLast, cleanSegment } = require("../lib/organizer");
const { buildM3u, buildCsv, buildRekordboxXml, buildSeratoCrate, seratoPath } = require("../lib/exporters");
const { tagsFromFilename } = require("../lib/metadata");
const { backupLibrary } = require("../lib/backup");

// Bibliothèque de test : MP3 factices (entête ID3), un doublon, un suspect.
const makeLibrary = () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "decklab-lib-"));
  const id3 = Buffer.concat([Buffer.from("ID3"), Buffer.alloc(200, 7)]);
  const write = (rel, content) => {
    const full = path.join(root, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content);
    return full;
  };
  write("Daft Punk - One More Time.mp3", id3);
  write("sub/Copie - One More Time.mp3", id3); // doublon strict
  write("Autre - Morceau.mp3", Buffer.concat([Buffer.from("ID3"), Buffer.alloc(300, 9)]));
  write("vide.mp3", Buffer.alloc(0)); // suspect : vide
  write("deguise.mp3", Buffer.concat([Buffer.from("MZ"), Buffer.alloc(100 * 1024, 1)])); // exécutable déguisé
  write("notes.txt", Buffer.from("pas de l'audio"));
  return root;
};

test("scanner : fichiers audio uniquement, garde isInside", () => {
  const root = makeLibrary();
  try {
    const files = scanLibrary(root);
    assert.equal(files.length, 5, "5 fichiers audio (le .txt est ignoré)");
    assert.ok(files.every((f) => f.ext === ".mp3"));
    assert.ok(isInside(root, path.join(root, "sub", "x.mp3")));
    assert.ok(!isInside(root, path.join(root, "..", "ailleurs.mp3")));
    assert.ok(!isInside(root, root), "la racine elle-même n'est pas un fichier dedans");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("doublons : groupe strict détecté, pas de faux positifs", async () => {
  const root = makeLibrary();
  try {
    const files = scanLibrary(root);
    const groups = await findDuplicates(files);
    assert.equal(groups.length, 1, "un seul groupe de doublons");
    assert.equal(groups[0].files.length, 2);
    const names = groups[0].files.map((f) => f.rel).sort();
    assert.ok(names[0].includes("Daft Punk") && names[1].includes("Copie"));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("suspects : vide, minuscule et exécutable déguisé signalés", () => {
  const root = makeLibrary();
  try {
    const files = scanLibrary(root);
    const flagged = findSuspicious(files);
    const byName = new Map(flagged.map((f) => [path.basename(f.file.rel), f.reasons]));
    assert.ok(byName.get("vide.mp3").includes("empty"));
    assert.ok(byName.get("deguise.mp3").includes("executable_disguised"));
    assert.ok(byName.get("deguise.mp3").includes("bad_header"));
    // Les vrais MP3 (entête ID3) ne sont pas signalés pour l'entête.
    assert.ok(!byName.has("Autre - Morceau.mp3") || !byName.get("Autre - Morceau.mp3").includes("bad_header"));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("organizer : plan par artiste, application, annulation", () => {
  const root = makeLibrary();
  try {
    const files = scanLibrary(root).map((file) => ({
      ...file,
      tags: tagsFromFilename(file.name),
    }));
    const plan = buildPlan(root, files, "artist");
    assert.ok(plan.length >= 3, "des déplacements sont prévus");
    assert.ok(plan.every((m) => isInside(root, m.to)), "tout reste dans la bibliothèque");

    const applied = applyPlan(root, plan);
    assert.equal(applied.errors.length, 0);
    assert.ok(fs.existsSync(path.join(root, "Daft Punk", "Daft Punk - One More Time.mp3")));
    assert.ok(fs.existsSync(path.join(root, ".decklab-journal.json")), "journal écrit");

    const undone = undoLast(root);
    assert.equal(undone.errors.length, 0);
    assert.ok(fs.existsSync(path.join(root, "Daft Punk - One More Time.mp3")), "annulation effective");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("organizer : cleanSegment préserve espaces/tirets, retire l'interdit", () => {
  assert.equal(cleanSegment("Daft Punk - One More Time?"), "Daft Punk - One More Time");
  assert.equal(cleanSegment("AC/DC: Back <in> Black"), "AC DC Back in Black");
  assert.equal(cleanSegment("   "), "Inconnu");
});

test("exports : M3U, CSV (anti-injection), Rekordbox XML, Serato crate", () => {
  const rows = [
    {
      path: "C:\\Musique\\Daft Punk - One More Time.mp3",
      rel: "Daft Punk - One More Time.mp3",
      name: "Daft Punk - One More Time.mp3",
      ext: ".mp3",
      size: 123456,
      duration: 320,
      bpm: 123,
      key: "8A",
      tags: { artist: "Daft Punk", title: "One More Time", album: "Discovery" },
    },
    {
      path: "C:\\Musique\\=HYPERLINK.mp3",
      rel: "=HYPERLINK.mp3",
      name: "=HYPERLINK.mp3",
      ext: ".mp3",
      size: 10,
      duration: 0,
      bpm: "",
      key: "",
      tags: { artist: "", title: "", album: "" },
    },
  ];

  const m3u = buildM3u(rows);
  assert.ok(m3u.startsWith("#EXTM3U"));
  assert.ok(m3u.includes("#EXTINF:320,Daft Punk - One More Time"));

  const csv = buildCsv(rows);
  assert.ok(csv.includes('"\'=HYPERLINK.mp3"'), "injection de formule neutralisée");

  const xml = buildRekordboxXml(rows);
  assert.ok(xml.includes("<DJ_PLAYLISTS"));
  assert.ok(xml.includes('AverageBpm="123"'));
  assert.ok(xml.includes('Tonality="Am"'), "8A → Am");
  assert.ok(xml.includes("file://localhost/C:/Musique/"));

  const crate = buildSeratoCrate(rows.map((r) => r.path));
  assert.equal(crate.slice(0, 4).toString("ascii"), "vrsn");
  assert.ok(crate.includes(Buffer.from("otrk", "ascii")));
  assert.equal(seratoPath("C:\\Musique\\x.mp3"), "Musique/x.mp3");
  // Chemin UTF-16BE présent dans le binaire.
  const utf16 = Buffer.alloc("Musique/x.mp3".length * 2);
  for (let i = 0; i < "Musique/x.mp3".length; i++) utf16.writeUInt16BE("Musique/x.mp3".charCodeAt(i), i * 2);
  assert.ok(buildSeratoCrate(["C:\\Musique\\x.mp3"]).includes(utf16));
});

test("backup : copie additive, reprise, destination hors source exigée", () => {
  const root = makeLibrary();
  const dest = fs.mkdtempSync(path.join(os.tmpdir(), "decklab-bak-"));
  try {
    const files = scanLibrary(root);
    const first = backupLibrary(root, dest, files);
    assert.equal(first.copied, files.length);
    assert.equal(first.errors.length, 0);
    const second = backupLibrary(root, dest, files);
    assert.equal(second.copied, 0, "reprise : tout est déjà à jour");
    assert.equal(second.skipped, files.length);
    assert.throws(
      () => backupLibrary(root, path.join(root, "sauvegarde"), files),
      /intérieur/,
      "destination dans la source refusée"
    );
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
    fs.rmSync(dest, { recursive: true, force: true });
  }
});
