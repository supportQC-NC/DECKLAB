// src/config/i18n.js
// Internationalisation (CLAUDE.md §12, DEC-014) : français par défaut,
// bascule FR/EN mémorisée en localStorage. La détection navigateur est
// volontairement désactivée (choix du propriétaire : FR par défaut).
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

import fr from "../locales/fr.json";
import en from "../locales/en.json";

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: { fr: { translation: fr }, en: { translation: en } },
    fallbackLng: "fr",
    supportedLngs: ["fr", "en"],
    detection: {
      order: ["localStorage"], // uniquement la préférence mémorisée — sinon FR
      caches: ["localStorage"],
      lookupLocalStorage: "decklab_lang",
    },
    interpolation: { escapeValue: false }, // React échappe déjà
  });

export default i18n;
