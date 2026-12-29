// utils/id3.js — lecture LOCALE des métadonnées MP3 (Music Library Manager,
// CLAUDE.md §4.3). ID3v2.2/2.3/2.4 (trames texte) + repli ID3v1. Aucune
// dépendance, aucun envoi réseau : on lit le début et la fin du fichier.

const decodeText = (bytes, encoding) => {
  try {
    if (encoding === 1) return new TextDecoder("utf-16").decode(bytes);
    if (encoding === 2) return new TextDecoder("utf-16be").decode(bytes);
    if (encoding === 3) return new TextDecoder("utf-8").decode(bytes);
    return new TextDecoder("latin1").decode(bytes);
  } catch {
    return "";
  }
};

const clean = (value) =>
  String(value || "")
    .replace(/\0+/g, "")
    .trim();

// Taille « synchsafe » (7 bits par octet) des en-têtes ID3v2.
const synchsafe = (b0, b1, b2, b3) => (b0 << 21) | (b1 << 14) | (b2 << 7) | b3;

// v2.3/2.4 → v2.2 : correspondance des trames texte utiles.
const FRAME_MAP = {
  TIT2: "title", TT2: "title",
  TPE1: "artist", TP1: "artist",
  TALB: "album", TAL: "album",
  TCON: "genre", TCO: "genre",
  TYER: "year", TDRC: "year", TYE: "year",
  TBPM: "bpm", TBP: "bpm",
  TKEY: "key", TKE: "key",
};

// Analyse l'en-tête ID3v2 contenu dans `header` (Uint8Array du début du fichier).
const parseId3v2 = (header) => {
  if (header.length < 10 || header[0] !== 0x49 || header[1] !== 0x44 || header[2] !== 0x33) {
    return null; // pas de "ID3"
  }
  const version = header[3]; // 2, 3 ou 4
  const flags = header[5];
  const tagSize = synchsafe(header[6], header[7], header[8], header[9]);
  const tags = {};
  let offset = 10;
  if (flags & 0x40) {
    // En-tête étendu : on le saute (taille aux 4 octets suivants).
    if (version === 4) offset += synchsafe(header[10], header[11], header[12], header[13]);
    else offset += (header[10] << 24) | (header[11] << 16) | (header[12] << 8) | header[13];
    offset += 4;
  }
  const end = Math.min(10 + tagSize, header.length);
  const idSize = version === 2 ? 3 : 4;
  const headSize = version === 2 ? 6 : 10;

  while (offset + headSize <= end) {
    const id = String.fromCharCode(...header.slice(offset, offset + idSize));
    if (!/^[A-Z0-9]+$/.test(id)) break; // padding atteint
    let size;
    if (version === 2) {
      size = (header[offset + 3] << 16) | (header[offset + 4] << 8) | header[offset + 5];
    } else if (version === 4) {
      size = synchsafe(header[offset + 4], header[offset + 5], header[offset + 6], header[offset + 7]);
    } else {
      size = (header[offset + 4] << 24) | (header[offset + 5] << 16) | (header[offset + 6] << 8) | header[offset + 7];
    }
    if (size <= 0 || offset + headSize + size > header.length) break;

    const field = FRAME_MAP[id];
    if (field && !tags[field]) {
      const body = header.slice(offset + headSize, offset + headSize + size);
      tags[field] = clean(decodeText(body.slice(1), body[0]));
    }
    offset += headSize + size;
  }
  return Object.keys(tags).length ? tags : null;
};

// ID3v1 : 128 derniers octets commençant par "TAG".
const parseId3v1 = (tail) => {
  if (tail.length < 128) return null;
  const base = tail.length - 128;
  if (tail[base] !== 0x54 || tail[base + 1] !== 0x41 || tail[base + 2] !== 0x47) return null;
  const read = (from, len) => clean(decodeText(tail.slice(base + from, base + from + len), 0));
  const tags = {
    title: read(3, 30),
    artist: read(33, 30),
    album: read(63, 30),
    year: read(93, 4),
  };
  return tags.title || tags.artist ? tags : null;
};

// Lit les métadonnées d'un fichier audio (MP3 : ID3v2 puis v1 ; autres
// formats : null — assumé, FLAC/Vorbis hors périmètre de cette version).
export const readAudioTags = async (file) => {
  try {
    const head = new Uint8Array(await file.slice(0, 128 * 1024).arrayBuffer());
    const v2 = parseId3v2(head);
    if (v2?.title || v2?.artist) return v2;
    const tail = new Uint8Array(await file.slice(Math.max(0, file.size - 128)).arrayBuffer());
    return parseId3v1(tail) || v2;
  } catch {
    return null;
  }
};

// Empreinte rapide pour les doublons EXACTS : SHA-256 des 512 premiers Ko
// (+ taille). Deux fichiers identiques partagent toujours la même empreinte.
export const quickHash = async (file) => {
  const chunk = await file.slice(0, 512 * 1024).arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", chunk);
  return `${file.size}-${Array.from(new Uint8Array(digest).slice(0, 12))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")}`;
};

// Nettoie un nom pour la suggestion « Artiste - Titre.ext ».
export const suggestFileName = (tags, originalName) => {
  if (!tags?.artist || !tags?.title) return null;
  const ext = (originalName.match(/\.[^.]+$/) || [""])[0].toLowerCase();
  const sanitize = (value) => clean(value).replace(/[\\/:*?"<>|]+/g, "").slice(0, 80);
  const proposed = `${sanitize(tags.artist)} - ${sanitize(tags.title)}${ext}`;
  return proposed.toLowerCase() === originalName.toLowerCase() ? null : proposed;
};
