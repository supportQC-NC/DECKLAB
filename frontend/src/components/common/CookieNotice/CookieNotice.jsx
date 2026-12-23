// components/common/CookieNotice/CookieNotice.jsx — bandeau cookies (DEC-043).
// DeckLab n'utilise QUE des cookies/stockages strictement nécessaires
// (session de connexion, préférences locales) : le bandeau est informatif,
// conformément à la réglementation sur les cookies essentiels.
import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import "./CookieNotice.scss";

const STORAGE_KEY = "dl-cookie-notice-v1";

const readAcknowledged = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === "ok";
  } catch {
    return true; // stockage indisponible : ne pas bloquer l'interface
  }
};

const CookieNotice = () => {
  const { t } = useTranslation();
  const [acknowledged, setAcknowledged] = useState(readAcknowledged);

  if (acknowledged) return null;

  const accept = () => {
    try {
      localStorage.setItem(STORAGE_KEY, "ok");
    } catch {
      // stockage indisponible : on masque pour la session en cours
    }
    setAcknowledged(true);
  };

  return (
    <div className="dl-cookies" role="region" aria-label={t("cookies.title")}>
      <p>
        <strong>🍪 {t("cookies.title")}</strong> {t("cookies.text")}{" "}
        <Link to="/legal/mentions">{t("cookies.more")}</Link>
      </p>
      <button type="button" onClick={accept}>
        {t("cookies.ok")}
      </button>
    </div>
  );
};

export default CookieNotice;
