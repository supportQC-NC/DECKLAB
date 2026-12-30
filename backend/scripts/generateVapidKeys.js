// scripts/generateVapidKeys.js — génère la paire de clés VAPID du push web
// (DEC-082). Nécessite le paquet web-push (installé par le propriétaire).
// Usage : npm run push:keys → copier les deux lignes dans le .env
const run = async () => {
  let webPush;
  try {
    const mod = await import("web-push");
    webPush = mod.default ?? mod; // CJS ou ESM selon la version du paquet
  } catch {
    console.error("❌ web-push n'est pas installé : npm install web-push");
    process.exit(1);
  }
  const keys = webPush.generateVAPIDKeys();
  console.log("Ajoutez ces lignes à votre .env :\n");
  console.log(`VAPID_PUBLIC_KEY=${keys.publicKey}`);
  console.log(`VAPID_PRIVATE_KEY=${keys.privateKey}`);
  console.log("VAPID_SUBJECT=mailto:contact@decklab.nc");
};

run();
