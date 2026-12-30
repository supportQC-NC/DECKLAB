// services/linkCheckService.js — vérificateur automatique des liens du
// module Ressources (DEC-078). Passage hebdomadaire (planifié dans server.js)
// + déclenchement manuel par l'admin. Prudent sur les faux positifs : seuls
// les 404/410 et les erreurs réseau marquent un lien comme mort — un 403 ou
// un 429 (protection anti-bot) ne condamne pas la ressource.
import ResourceLink from "../models/ResourceLinkModel.js";

const TIMEOUT_MS = 10000;
const DELAY_MS = 600; // espacement entre deux requêtes — politesse réseau
const DEAD_STATUSES = [404, 410];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const probe = async (url, method) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method,
      redirect: "follow",
      signal: controller.signal,
      headers: { "User-Agent": "DeckLabLinkCheck/1.0 (+https://decklab.nc)" },
    });
    return { status: res.status };
  } finally {
    clearTimeout(timer);
  }
};

export const checkOneLink = async (url) => {
  try {
    let result = await probe(url, "HEAD");
    // Certains serveurs refusent HEAD : on confirme en GET avant de juger.
    if (result.status === 405 || result.status === 501 || DEAD_STATUSES.includes(result.status)) {
      result = await probe(url, "GET");
    }
    return { ok: !DEAD_STATUSES.includes(result.status), httpStatus: result.status };
  } catch {
    return { ok: false, httpStatus: 0 }; // erreur réseau / DNS / timeout
  }
};

let running = false;
let lastRun = null; // { at, checked, dead } — consommé par la page Santé admin
export const getLinkCheckStatus = () => lastRun;

// Parcourt séquentiellement toutes les ressources publiées.
export const runLinkCheck = async () => {
  if (running) return { skipped: true };
  running = true;
  try {
    const links = await ResourceLink.find({ status: "approved" }).select("url").lean();
    let dead = 0;
    for (const link of links) {
      const result = await checkOneLink(link.url);
      if (!result.ok) dead += 1;
      await ResourceLink.updateOne(
        { _id: link._id },
        { $set: { lastCheck: { at: new Date(), ok: result.ok, httpStatus: result.httpStatus } } }
      );
      await wait(DELAY_MS);
    }
    console.log(`[linkCheck] ${links.length} lien(s) vérifiés, ${dead} mort(s) présumé(s).`);
    lastRun = { at: new Date(), checked: links.length, dead };
    return { checked: links.length, dead };
  } catch (error) {
    console.error(`[linkCheck] échec: ${error.message}`);
    return { error: error.message };
  } finally {
    running = false;
  }
};

// Planification : un passage par semaine, lancé depuis server.js.
export const scheduleLinkCheck = () => {
  const WEEK = 7 * 24 * 60 * 60 * 1000;
  // Premier passage 10 minutes après le démarrage (laisse le serveur respirer).
  setTimeout(() => {
    runLinkCheck();
    setInterval(runLinkCheck, WEEK);
  }, 10 * 60 * 1000);
};
