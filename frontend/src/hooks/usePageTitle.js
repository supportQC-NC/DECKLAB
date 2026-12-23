// hooks/usePageTitle.js — titre d'onglet par écran (SEO côté SPA — IDEA-024).
// Les robots reçoivent leurs métadonnées côté serveur ; ce hook soigne la
// navigation réelle (titre d'onglet, historique).
import { useEffect } from "react";

const SITE = "DeckLab";

const usePageTitle = (title) => {
  useEffect(() => {
    const previous = document.title;
    document.title = title ? `${title} | ${SITE}` : SITE;
    return () => {
      document.title = previous;
    };
  }, [title]);
};

export default usePageTitle;
