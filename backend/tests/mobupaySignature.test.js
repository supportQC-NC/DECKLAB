// Tests de la vérification de signature des webhooks MobuPay (DEC-027,
// durcie à l'audit 2026-12-30 : V2 horodatée uniquement, V1 supprimée).
import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";

process.env.MOBUPAY_WEBHOOK_SECRET = "secret-webhook-de-test";
const { verifyWebhookSignature } = await import("../services/mobupayService.js");

const sign = (body, ts) =>
  crypto
    .createHmac("sha256", process.env.MOBUPAY_WEBHOOK_SECRET)
    .update(`${ts}.${body}`)
    .digest("hex");

test("accepte une signature V2 valide et récente", () => {
  const body = JSON.stringify({ type: "payment.captured", data: { reference: "ref-1" } });
  const ts = Math.floor(Date.now() / 1000);
  const headers = { "x-mobupay-signature-v2": sign(body, ts), "x-mobupay-timestamp": String(ts) };
  assert.equal(verifyWebhookSignature(body, headers), true);
});

test("rejette un corps modifié (HMAC invalide)", () => {
  const body = JSON.stringify({ type: "payment.captured" });
  const ts = Math.floor(Date.now() / 1000);
  const headers = { "x-mobupay-signature-v2": sign(body, ts), "x-mobupay-timestamp": String(ts) };
  assert.equal(verifyWebhookSignature(body + " ", headers), false);
});

test("rejette un timestamp hors tolérance (anti-rejeu)", () => {
  const body = "{}";
  const ts = Math.floor(Date.now() / 1000) - 3600; // il y a une heure
  const headers = { "x-mobupay-signature-v2": sign(body, ts), "x-mobupay-timestamp": String(ts) };
  assert.equal(verifyWebhookSignature(body, headers), false);
});

test("rejette l'ancienne signature V1 sans timestamp (supprimée à l'audit)", () => {
  const body = "{}";
  const sigV1 = crypto
    .createHmac("sha256", process.env.MOBUPAY_WEBHOOK_SECRET)
    .update(body)
    .digest("hex");
  assert.equal(verifyWebhookSignature(body, { "x-mobupay-signature": sigV1 }), false);
});

test("rejette tout si le secret n'est pas configuré (fail closed)", async () => {
  const saved = process.env.MOBUPAY_WEBHOOK_SECRET;
  delete process.env.MOBUPAY_WEBHOOK_SECRET;
  assert.equal(verifyWebhookSignature("{}", {}), false);
  process.env.MOBUPAY_WEBHOOK_SECRET = saved;
});
