// components/common/LanguageSwitcher/LanguageSwitcher.jsx
// Bascule FR/EN (DEC-014). La préférence est mémorisée par i18next (localStorage).
import { useTranslation } from "react-i18next";
import "./LanguageSwitcher.scss";

const LANGS = ["fr", "en"];

const LanguageSwitcher = () => {
  const { i18n } = useTranslation();
  const current = (i18n.resolvedLanguage || "fr").slice(0, 2);

  return (
    <div className="dl-lang" role="group" aria-label="Langue / Language">
      {LANGS.map((lng) => (
        <button
          key={lng}
          type="button"
          className={`dl-lang__btn${current === lng ? " is-active" : ""}`}
          aria-pressed={current === lng}
          onClick={() => i18n.changeLanguage(lng)}
        >
          {lng.toUpperCase()}
        </button>
      ))}
    </div>
  );
};

export default LanguageSwitcher;
