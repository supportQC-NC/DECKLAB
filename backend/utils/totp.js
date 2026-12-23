// utils/totp.js — double authentification TOTP (RFC 6238) SANS dépendance
// (IDEA-028). Secret base32, HMAC-SHA1, pas de 30 s, codes à 6 chiffres,
// tolérance ±1 pas pour absorber les horloges décalées.
import crypto from "crypto";

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export const generateTotpSecret = () => {
  const bytes = crypto.randomBytes(20);
  let bits = 0;
  let value = 0;
  let output = "";
  for (const byte of bytes) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  return output;
};

const base32Decode = (input) => {
  const clean = String(input).toUpperCase().replace(/[^A-Z2-7]/g, "");
  let bits = 0;
  let value = 0;
  const bytes = [];
  for (const char of clean) {
    value = (value << 5) | BASE32_ALPHABET.indexOf(char);
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
};

const totpCode = (secret, stepOffset = 0) => {
  const counter = Math.floor(Date.now() / 30000) + stepOffset;
  const buffer = Buffer.alloc(8);
  buffer.writeBigUInt64BE(BigInt(counter));
  const digest = crypto.createHmac("sha1", base32Decode(secret)).update(buffer).digest();
  const offset = digest[digest.length - 1] & 0xf;
  const code = (digest.readUInt32BE(offset) & 0x7fffffff) % 1_000_000;
  return String(code).padStart(6, "0");
};

export const verifyTotp = (secret, code) => {
  const given = String(code || "").trim();
  if (!/^\d{6}$/.test(given) || !secret) return false;
  return [-1, 0, 1].some((offset) => {
    const expected = totpCode(secret, offset);
    // Comparaison à temps constant.
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(given));
  });
};

// URL otpauth:// à encoder en QR pour Google Authenticator & co.
// digits/period omis (valeurs par défaut) pour tenir dans un QR version 5
// (106 octets — DEC-053) ; au-delà, le libellé e-mail est abandonné.
export const totpUri = (secret, email) => {
  const full = `otpauth://totp/DeckLab:${encodeURIComponent(email)}?secret=${secret}&issuer=DeckLab`;
  return full.length <= 106 ? full : `otpauth://totp/DeckLab?secret=${secret}&issuer=DeckLab`;
};
