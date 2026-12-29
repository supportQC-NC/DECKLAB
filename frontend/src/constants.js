// src/constants.js
export const BASE_URL = "";

// Parité fixe CFP (identique au backend — mobupayService.js) : 1 EUR = 119,332 XPF.
export const EUR_TO_XPF = 119.332;
export const eurToXpf = (eur) => Math.round(Number(eur || 0) * EUR_TO_XPF);
export const formatXpf = (eur) => eurToXpf(eur).toLocaleString("fr-FR");

// Taux indicatif EUR → USD pour l'AFFICHAGE uniquement (le débit réel reste
// en XPF, parité fixe). Valeur de repli — le taux réel vient de la config
// publique (clé admin « pricing.usdPerEur », /api/config).
export const USD_PER_EUR = 1.08;

// Devise d'affichage selon la localisation (demande propriétaire) :
// Nouvelle-Calédonie → XPF, Europe → EUR, reste du monde → USD.
// Détection par fuseau horaire (aucun appel réseau), choix mémorisé.
export const detectCurrency = () => {
  try {
    const saved = window.localStorage.getItem("dl-currency");
    if (["XPF", "EUR", "USD"].includes(saved)) return saved;
  } catch {
    /* stockage indisponible */
  }
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (tz === "Pacific/Noumea") return "XPF";
    if (tz.startsWith("Europe/") || tz === "Atlantic/Canary" || tz === "Atlantic/Madeira") {
      return "EUR";
    }
    return "USD";
  } catch {
    return "EUR";
  }
};

export const rememberCurrency = (currency) => {
  try {
    window.localStorage.setItem("dl-currency", currency);
  } catch {
    /* stockage indisponible */
  }
};

// Formate un montant EUR dans la devise d'affichage demandée.
// `usdRate` : taux EUR→USD configurable en admin (pricing.usdPerEur).
export const formatPrice = (eur, currency, usdRate = USD_PER_EUR) => {
  const value = Number(eur || 0);
  if (currency === "XPF") return `${eurToXpf(value).toLocaleString("fr-FR")} XPF`;
  if (currency === "USD") {
    const rate = Number.isFinite(Number(usdRate)) && Number(usdRate) > 0 ? Number(usdRate) : USD_PER_EUR;
    return `$${(Math.round(value * rate * 100) / 100).toFixed(2).replace(/\.00$/, "")}`;
  }
  return `${value.toFixed(2).replace(/\.00$/, "").replace(".", ",")} €`;
};
export const HEALTH_URL = "/api/health";
export const USERS_URL = "/api/users";

// URLs des modules à venir (ajoutées au fil des phases validées) :
// PHASE 3 — export const ADMIN_URL = "/api/admin";
// DJ Map  — export const ETABLISSEMENTS_URL = "/api/etablissements";
