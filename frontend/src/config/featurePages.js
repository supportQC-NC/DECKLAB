// src/config/featurePages.js — pages « En savoir plus » des modules (demande
// propriétaire) : une page détaillée par section de l'accueil. Le contenu
// vient des locales (feature.<key>.*), la config porte icône, accent et lien
// réel du module (null = à venir).
import {
  RiGraduationCapLine,
  RiEqualizerLine,
  RiFolderMusicLine,
  RiCompassDiscoverLine,
  RiSparkling2Line,
  RiMapPin2Line,
  RiCalendarEventLine,
  RiSoundModuleLine,
} from "react-icons/ri";

const FEATURE_PAGES = {
  academy: { Icon: RiGraduationCapLine, accent: "violet", link: "/academy" },
  tools: { Icon: RiEqualizerLine, accent: "cyan", link: "/tools" },
  library: { Icon: RiFolderMusicLine, accent: "magenta", link: "/library" },
  discovery: { Icon: RiCompassDiscoverLine, accent: "violet", link: "/discovery" },
  setbuilder: { Icon: RiSparkling2Line, accent: "magenta", link: "/set-builder" },
  map: { Icon: RiMapPin2Line, accent: "cyan", link: "/map" },
  booking: { Icon: RiCalendarEventLine, accent: "violet", link: "/booking" },
  equipment: { Icon: RiSoundModuleLine, accent: "cyan", link: "/equipment" }, // §4.7 (DEC-085)
};

export const FEATURE_KEYS = Object.keys(FEATURE_PAGES);
export default FEATURE_PAGES;
