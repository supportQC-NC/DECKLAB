// desktop/lib/exporters.js — exports de bibliothèque (§4.3, DEC-077/093).
// M3U8, CSV, Rekordbox XML (miroir de la version web /library, mais avec
// les chemins ABSOLUS que le desktop connaît) et Serato .crate (format
// binaire : enregistrements « tag 4 octets + longueur + données UTF-16BE »).
"use strict";
const path = require("path");

const xmlEsc = (value) =>
  String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// Camelot → notation classique attendue par Rekordbox (Tonality).
const CAMELOT_TO_CLASSIC = {
  "1A": "Abm", "2A": "Ebm", "3A": "Bbm", "4A": "Fm", "5A": "Cm", "6A": "Gm",
  "7A": "Dm", "8A": "Am", "9A": "Em", "10A": "Bm", "11A": "F#m", "12A": "Dbm",
  "1B": "B", "2B": "F#", "3B": "Db", "4B": "Ab", "5B": "Eb", "6B": "Bb",
  "7B": "F", "8B": "C", "9B": "G", "10B": "D", "11B": "A", "12B": "E",
};
const toTonality = (key) => CAMELOT_TO_CLASSIC[String(key || "").toUpperCase()] || key || "";

/** Playlist M3U8 (chemins absolus). */
const buildM3u = (rows) => {
  const lines = ["#EXTM3U"];
  for (const row of rows) {
    const name = row.tags && row.tags.title ? row.tags.title : row.name;
    const artist = (row.tags && row.tags.artist) || "";
    const duration = row.duration ? Math.round(row.duration) : -1;
    lines.push(`#EXTINF:${duration},${artist ? `${artist} - ` : ""}${name}`);
    lines.push(row.path);
  }
  return lines.join("\n");
};

/** Export CSV (BOM UTF-8, point-virgule — mêmes conventions que le site). */
const buildCsv = (rows) => {
  const cell = (value) => {
    let s = String(value == null ? "" : value).replace(/"/g, '""');
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s}"`;
  };
  const lines = [
    ["Fichier", "Artiste", "Titre", "Album", "BPM", "Clé", "Durée (s)", "Taille (o)", "Chemin"]
      .map(cell)
      .join(";"),
  ];
  for (const row of rows) {
    lines.push(
      [
        row.name,
        (row.tags && row.tags.artist) || "",
        (row.tags && row.tags.title) || "",
        (row.tags && row.tags.album) || "",
        row.bpm || (row.tags && row.tags.bpm) || "",
        row.key || (row.tags && row.tags.key) || "",
        row.duration ? Math.round(row.duration) : "",
        row.size,
        row.path,
      ]
        .map(cell)
        .join(";")
    );
  }
  return "﻿" + lines.join("\r\n");
};

/** Rekordbox XML (DJ_PLAYLISTS) — importable via Préférences → Avancé. */
const buildRekordboxXml = (rows) => {
  const tracks = rows.map((row, i) => {
    const id = i + 1;
    const name = (row.tags && row.tags.title) || row.name.replace(/\.[^.]+$/, "");
    const bpm = row.bpm || (row.tags && row.tags.bpm) || "";
    const key = row.key || (row.tags && row.tags.key) || "";
    const full = row.path.split(path.sep).join("/");
    const location = `file://localhost/${encodeURI(full).replace(/#/g, "%23")}`;
    const attrs = [
      `TrackID="${id}"`,
      `Name="${xmlEsc(name)}"`,
      `Artist="${xmlEsc((row.tags && row.tags.artist) || "")}"`,
      `Album="${xmlEsc((row.tags && row.tags.album) || "")}"`,
      `Kind="${xmlEsc(row.ext.slice(1).toUpperCase())} File"`,
      `Size="${row.size}"`,
      row.duration ? `TotalTime="${Math.round(row.duration)}"` : "",
      bpm ? `AverageBpm="${xmlEsc(bpm)}"` : "",
      key ? `Tonality="${xmlEsc(toTonality(key))}"` : "",
      `Location="${xmlEsc(location)}"`,
    ].filter(Boolean);
    return { id, line: `    <TRACK ${attrs.join(" ")}/>` };
  });
  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<DJ_PLAYLISTS Version="1.0.0">`,
    `  <PRODUCT Name="DeckLab" Version="1.0" Company="DeckLab"/>`,
    `  <COLLECTION Entries="${tracks.length}">`,
    ...tracks.map((track) => track.line),
    `  </COLLECTION>`,
    `  <PLAYLISTS>`,
    `    <NODE Type="0" Name="ROOT" Count="1">`,
    `      <NODE Name="DeckLab" Type="1" KeyType="0" Entries="${tracks.length}">`,
    ...tracks.map((track) => `        <TRACK Key="${track.id}"/>`),
    `      </NODE>`,
    `    </NODE>`,
    `  </PLAYLISTS>`,
    `</DJ_PLAYLISTS>`,
  ].join("\n");
};

// ===== Serato .crate (DEC-077, reporté desktop → livré DEC-093) =====
// Format binaire observé des crates Serato : suite d'enregistrements
// « tag ASCII 4 octets + longueur BE 4 octets + données ». Les chaînes
// sont en UTF-16BE. Chemins SANS la lettre de lecteur (le crate vit sur
// le même volume que la musique, dans _Serato_/Subcrates/).

const utf16be = (text) => {
  const buffer = Buffer.alloc(text.length * 2);
  for (let i = 0; i < text.length; i++) buffer.writeUInt16BE(text.charCodeAt(i), i * 2);
  return buffer;
};

const record = (tag, payload) => {
  const header = Buffer.alloc(8);
  header.write(tag, 0, 4, "ascii");
  header.writeUInt32BE(payload.length, 4);
  return Buffer.concat([header, payload]);
};

/** Chemin absolu Windows → chemin crate (sans lettre de lecteur, slashes /). */
const seratoPath = (absolute) => {
  let p = absolute.split(path.sep).join("/");
  const m = p.match(/^[A-Za-z]:\/(.*)$/);
  if (m) p = m[1];
  return p.replace(/^\/+/, "");
};

/** Construit le contenu binaire d'un crate Serato à partir des chemins. */
const buildSeratoCrate = (absolutePaths) => {
  const parts = [record("vrsn", utf16be("1.0/Serato ScratchLive Crate"))];
  for (const absolute of absolutePaths) {
    const ptrk = record("ptrk", utf16be(seratoPath(absolute)));
    parts.push(record("otrk", ptrk));
  }
  return Buffer.concat(parts);
};

module.exports = { buildM3u, buildCsv, buildRekordboxXml, buildSeratoCrate, seratoPath, toTonality };
