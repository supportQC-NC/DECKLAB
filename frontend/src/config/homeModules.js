// src/config/homeModules.js
// Les sections modules de la homepage, dans l'ordre imposé (CLAUDE.md §11)
// + DJ Equipment ajouté en 8e position (§4.7, DEC-085).
// Chaque entrée référence ses clés de traduction (locales/*.json → modules.<key>).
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

const homeModules = [
  { key: "academy", id: "academy", Icon: RiGraduationCapLine, link: "/academy" },
  { key: "tools", id: "tools", Icon: RiEqualizerLine, link: "/tools" },
  { key: "library", id: "library", Icon: RiFolderMusicLine, link: "/library" },
  { key: "discovery", id: "discovery", Icon: RiCompassDiscoverLine, link: "/discovery" },
  { key: "setbuilder", id: "setbuilder", Icon: RiSparkling2Line, link: "/set-builder" },
  { key: "map", id: "map", Icon: RiMapPin2Line, link: "/map" },
  { key: "booking", id: "booking", Icon: RiCalendarEventLine, link: "/booking" },
  { key: "equipment", id: "equipment", Icon: RiSoundModuleLine, link: "/equipment" }, // §4.7 (DEC-085)
];

export default homeModules;
