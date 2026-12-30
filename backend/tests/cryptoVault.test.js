// Tests du coffre de chiffrement (SMTP personnels, DEC-081).
// Lancement : npm test (node --test, aucun framework externe).
import { test } from "node:test";
import assert from "node:assert/strict";

process.env.PROMO_SMTP_KEY = "cle-de-test-suffisamment-longue-0123456789";
const { encryptSecret, decryptSecret } = await import("../utils/cryptoVault.js");

test("chiffre puis déchiffre à l'identique (aller-retour)", () => {
  const secret = "m0t-de-p@sse-d'application & accents éèà €";
  const stored = encryptSecret(secret);
  assert.notEqual(stored, secret, "le secret ne doit jamais être stocké en clair");
  assert.match(stored, /^[0-9a-f]+:[0-9a-f]+:[0-9a-f]+$/, "format iv:tag:données");
  assert.equal(decryptSecret(stored), secret);
});

test("deux chiffrements du même secret diffèrent (IV aléatoire)", () => {
  const a = encryptSecret("same-secret");
  const b = encryptSecret("same-secret");
  assert.notEqual(a, b);
  assert.equal(decryptSecret(a), decryptSecret(b));
});

test("une donnée falsifiée est rejetée (GCM authentifié)", () => {
  const stored = encryptSecret("secret");
  const [iv, tag, data] = stored.split(":");
  const flipped = data.slice(0, -1) + (data.endsWith("0") ? "1" : "0");
  assert.throws(() => decryptSecret(`${iv}:${tag}:${flipped}`));
});
