// utils/cryptoVault.js — chiffrement au repos des secrets utilisateurs
// (mot de passe SMTP personnel de Promo Studio, DEC-081).
// AES-256-GCM. Clé : PROMO_SMTP_KEY (32+ caractères) si définie, sinon
// dérivée de JWT_SECRET (scrypt) — jamais de secret en clair en base.
import crypto from "crypto";

const getKey = () => {
  const source = process.env.PROMO_SMTP_KEY || process.env.JWT_SECRET;
  if (!source) throw new Error("PROMO_SMTP_KEY ou JWT_SECRET requis pour le chiffrement");
  return crypto.scryptSync(source, "decklab-vault-v1", 32);
};

// Retourne une chaîne "ivHex:tagHex:cipherHex".
export const encryptSecret = (plain) => {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getKey(), iv);
  const encrypted = Buffer.concat([cipher.update(String(plain), "utf8"), cipher.final()]);
  return `${iv.toString("hex")}:${cipher.getAuthTag().toString("hex")}:${encrypted.toString("hex")}`;
};

export const decryptSecret = (stored) => {
  const [ivHex, tagHex, dataHex] = String(stored).split(":");
  const decipher = crypto.createDecipheriv("aes-256-gcm", getKey(), Buffer.from(ivHex, "hex"));
  decipher.setAuthTag(Buffer.from(tagHex, "hex"));
  return Buffer.concat([decipher.update(Buffer.from(dataHex, "hex")), decipher.final()]).toString("utf8");
};
