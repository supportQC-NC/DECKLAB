// backend/services/mobupayService.js — intégration MobuPay (DEC-027).
// Docs : https://app.mobupay.nc/docs — sandbox via clé sk_test_ (la clé
// détermine l'environnement). Clés serveur uniquement, jamais exposées.
import crypto from "crypto";

// Noms de variables acceptés : MOBUPAY_SECRET_KEY ou MOBUPAY_KEY (autre projet).
const apiKey = () => process.env.MOBUPAY_SECRET_KEY || process.env.MOBUPAY_KEY || "";
const BASE_URL = () => process.env.MOBUPAY_API_BASE || "https://api.mobupay.nc/api/v1";

// Taux fixe de parité CFP : 1 EUR = 119,332 XPF (le XPF n'a pas de décimales).
export const EUR_TO_XPF = 119.332;
export const eurToXpf = (eur) => Math.round(eur * EUR_TO_XPF);

export const isSandbox = () => apiKey().startsWith("sk_test_");

// MobuPay refuse les notificationUrl privées/localhost (adresse publique exigée).
const isPublicUrl = (url) => {
  try {
    const { hostname } = new URL(url);
    return !(
      hostname === "localhost" ||
      hostname.endsWith(".local") ||
      /^127\./.test(hostname) ||
      /^10\./.test(hostname) ||
      /^192\.168\./.test(hostname) ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(hostname)
    );
  } catch {
    return false;
  }
};

// Crée un lien de paiement hébergé → { checkoutUrl, paymentId, linkId }.
// Champ réel de l'API : linkUrl. En local le webhook est omis : la
// confirmation passe par la relecture GET /payments/{id} (DEC-028).
export const createPaymentLink = async ({ amountXpf, reference, redirectUrl, failureRedirectUrl, notificationUrl }) => {
  const key = apiKey();
  if (!key) {
    const error = new Error("Paiement non configuré (MOBUPAY_SECRET_KEY / MOBUPAY_KEY manquante)");
    error.statusCode = 503;
    throw error;
  }

  const body = {
    order: { amount: amountXpf, currency: "XPF", reference },
    redirectUrl,
    failureRedirectUrl,
    expiresIn: 3600,
  };
  if (notificationUrl && isPublicUrl(notificationUrl)) {
    body.notificationUrl = notificationUrl;
  }

  const response = await fetch(`${BASE_URL()}/payments/links`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const data = await response.json().catch(() => ({}));
  const checkoutUrl = data.linkUrl || data.checkoutUrl;
  if (!response.ok || !checkoutUrl) {
    console.error(`[mobupay] création de lien échouée (${response.status}):`, JSON.stringify(data).slice(0, 300));
    const error = new Error(
      data.fields?.[0]?.message || data.message || "Le prestataire de paiement est indisponible. Réessayez."
    );
    error.statusCode = 502;
    throw error;
  }
  return { checkoutUrl, paymentId: data.paymentId, linkId: data.linkId };
};

// Relit le statut d'un paiement (repli local sans webhook).
export const getPayment = async (paymentId) => {
  const response = await fetch(`${BASE_URL()}/payments/${paymentId}`, {
    headers: { Authorization: `Bearer ${apiKey()}` },
  });
  if (!response.ok) return null;
  return response.json().catch(() => null);
};

// Vérifie la signature du webhook — V2 recommandée (HMAC-SHA256 de
// "{timestamp}.{corps brut}"), repli V1 (HMAC du corps brut seul).
export const verifyWebhookSignature = (rawBody, headers, toleranceSec = 300) => {
  const secret = process.env.MOBUPAY_WEBHOOK_SECRET;
  if (!secret) return false;
  const body = Buffer.isBuffer(rawBody) ? rawBody.toString("utf8") : String(rawBody);

  const sigV2 = headers["x-mobupay-signature-v2"];
  const ts = headers["x-mobupay-timestamp"];
  if (sigV2 && ts) {
    if (Math.abs(Date.now() / 1000 - Number(ts)) > toleranceSec) return false;
    const expected = crypto.createHmac("sha256", secret).update(`${ts}.${body}`).digest("hex");
    return (
      expected.length === String(sigV2).length &&
      crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(String(sigV2)))
    );
  }

  const sigV1 = headers["x-mobupay-signature"];
  if (sigV1) {
    const expected = crypto.createHmac("sha256", secret).update(body).digest("hex");
    return (
      expected.length === String(sigV1).length &&
      crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(String(sigV1)))
    );
  }
  return false;
};
