// src/utils/qrcode.js — générateur de QR code 100 % maison (DEC-053).
// Implémentation du standard ISO/IEC 18004, SANS dépendance : versions 4 et 5
// (choisies selon la longueur), correction d'erreur niveau L, mode octets,
// masque 0. Les deux versions utilisent UN seul bloc Reed-Solomon et un seul
// motif d'alignement — même structure, seuls les paramètres changent.
// Capacité : 78 octets (v4) / 106 octets (v5 — URI otpauth de la 2FA).
// L'arithmétique (corps de Galois GF(256), Reed-Solomon, BCH du format) est
// validée par des vecteurs de test connus (voir scripts de test du projet).

// Paramètres par version (niveau L) : taille, centre d'alignement,
// codewords de données et de correction.
const VERSIONS = [
  { size: 33, align: 26, data: 80, ec: 20 }, // version 4
  { size: 37, align: 30, data: 108, ec: 26 }, // version 5
];

// ===== Corps de Galois GF(256), polynôme 0x11D =====
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();
const gmul = (a, b) => (a && b ? GF_EXP[GF_LOG[a] + GF_LOG[b]] : 0);

// ===== Reed-Solomon (diviseur + reste) =====
export const rsDivisor = (degree) => {
  const result = new Array(degree).fill(0);
  result[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < result.length; j++) {
      result[j] = gmul(result[j], root);
      if (j + 1 < result.length) result[j] ^= result[j + 1];
    }
    root = gmul(root, 0x02);
  }
  return result;
};

export const rsRemainder = (data, divisor) => {
  const result = divisor.map(() => 0);
  for (const b of data) {
    const factor = b ^ result.shift();
    result.push(0);
    for (let i = 0; i < divisor.length; i++) {
      result[i] ^= gmul(divisor[i], factor);
    }
  }
  return result;
};

// ===== Information de format (BCH 15,5) — niveau L, masque 0 =====
export const formatBits = (ecLevelBits, mask) => {
  const data = (ecLevelBits << 3) | mask;
  let rem = data;
  for (let i = 0; i < 10; i++) {
    rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  }
  return ((data << 10) | rem) ^ 0x5412;
};

// ===== Encodage principal =====
export const makeQrMatrix = (text) => {
  const bytes = new TextEncoder().encode(text);
  // Plus petite version qui contient les données (en-tête mode+longueur : 2 octets).
  const version = VERSIONS.find((v) => bytes.length <= v.data - 2);
  if (!version) return null; // au-delà de la capacité
  const { size: SIZE, align: ALIGN, data: DATA_CODEWORDS, ec: EC_CODEWORDS } = version;

  // --- Flux de bits : mode octets (0100) + longueur (8 bits) + données ---
  const bits = [];
  const pushBits = (value, count) => {
    for (let i = count - 1; i >= 0; i--) bits.push((value >>> i) & 1);
  };
  pushBits(4, 4);
  pushBits(bytes.length, 8);
  for (const b of bytes) pushBits(b, 8);
  // Terminateur + alignement sur l'octet
  pushBits(0, Math.min(4, DATA_CODEWORDS * 8 - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);
  // Octets de bourrage alternés (0xEC, 0x11)
  for (let pad = 0xec; bits.length < DATA_CODEWORDS * 8; pad ^= 0xec ^ 0x11) {
    pushBits(pad, 8);
  }

  const dataCw = [];
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
    dataCw.push(b);
  }
  const allCw = dataCw.concat(rsRemainder(dataCw, rsDivisor(EC_CODEWORDS)));

  // --- Matrice + suivi des modules de fonction ---
  const modules = Array.from({ length: SIZE }, () => new Array(SIZE).fill(false));
  const isFunction = Array.from({ length: SIZE }, () => new Array(SIZE).fill(false));
  const set = (x, y, dark) => {
    modules[y][x] = dark;
    isFunction[y][x] = true;
  };

  // Motifs de repérage (3 coins) + séparateurs
  const drawFinder = (cx, cy) => {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx;
        const y = cy + dy;
        if (x < 0 || x >= SIZE || y < 0 || y >= SIZE) continue;
        const dist = Math.max(Math.abs(dx), Math.abs(dy));
        set(x, y, dist !== 2 && dist !== 4);
      }
    }
  };
  drawFinder(3, 3);
  drawFinder(SIZE - 4, 3);
  drawFinder(3, SIZE - 4);

  // Motif d'alignement (versions 4-5 : un seul, en bas à droite)
  const ac = ALIGN;
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      set(ac + dx, ac + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
  }

  // Lignes de synchronisation
  for (let i = 0; i < SIZE; i++) {
    if (!isFunction[6][i]) set(i, 6, i % 2 === 0);
    if (!isFunction[i][6]) set(6, i, i % 2 === 0);
  }

  // Information de format (niveau L = 01, masque 0) + module sombre
  const fmt = formatBits(0b01, 0);
  const bit = (i) => ((fmt >>> i) & 1) !== 0;
  for (let i = 0; i <= 5; i++) set(8, i, bit(i));
  set(8, 7, bit(6));
  set(8, 8, bit(7));
  set(7, 8, bit(8));
  for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
  for (let i = 0; i < 8; i++) set(SIZE - 1 - i, 8, bit(i));
  for (let i = 8; i < 15; i++) set(8, SIZE - 15 + i, bit(i));
  set(8, SIZE - 8, true); // module sombre

  // --- Placement des données en zigzag (colonnes par paires, col 6 sautée) ---
  const dataBits = [];
  for (const cw of allCw) for (let i = 7; i >= 0; i--) dataBits.push((cw >>> i) & 1);
  let bitIndex = 0;
  for (let right = SIZE - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < SIZE; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? SIZE - 1 - vert : vert;
        if (!isFunction[y][x] && bitIndex < dataBits.length) {
          modules[y][x] = dataBits[bitIndex] === 1;
          bitIndex++;
        }
      }
    }
  }

  // --- Masque 0 : inversion si (x + y) pair, hors modules de fonction ---
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      if (!isFunction[y][x] && (x + y) % 2 === 0) {
        modules[y][x] = !modules[y][x];
      }
    }
  }

  return modules;
};

// ===== Rendu SVG (zone de silence de 4 modules, fond blanc requis) =====
export const qrToSvgPath = (modules) => {
  const parts = [];
  for (let y = 0; y < modules.length; y++) {
    for (let x = 0; x < modules.length; x++) {
      if (modules[y][x]) parts.push(`M${x + 4},${y + 4}h1v1h-1z`);
    }
  }
  return { path: parts.join(""), viewSize: modules.length + 8 };
};
