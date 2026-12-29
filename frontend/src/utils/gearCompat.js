// utils/gearCompat.js — rider intelligent (IDEA-034) : estimation de
// compatibilité entre le matériel maîtrisé du DJ (profil, texte libre) et la
// cabine de l'établissement (djGear/soundSystem, texte libre). Approche par
// mots-clés d'une taxonomie DJ connue — affichée comme ESTIMATION indicative.

const FAMILIES = [
  { key: "cdj", labels: ["cdj-3000", "cdj3000", "cdj-2000", "cdj2000", "cdj"], name: "CDJ" },
  { key: "xdj", labels: ["xdj-rx3", "xdj-rx2", "xdj-xz", "xdj"], name: "XDJ" },
  { key: "djm", labels: ["djm-900", "djm-a9", "djm-750", "djm-450", "djm"], name: "Table DJM" },
  { key: "controller", labels: ["ddj", "contrôleur", "controleur", "controller", "flx", "mixtrack", "mc7000"], name: "Contrôleur" },
  { key: "turntables", labels: ["sl-1200", "sl1200", "platine vinyle", "turntable", "plx-1000", "plx-crss", "vinyle"], name: "Platines vinyle" },
  { key: "serato", labels: ["serato"], name: "Serato" },
  { key: "rekordbox", labels: ["rekordbox", "record box"], name: "Rekordbox" },
  { key: "traktor", labels: ["traktor"], name: "Traktor" },
  { key: "usb", labels: ["usb", "clé usb", "cle usb"], name: "USB" },
];

const detect = (text) => {
  const lower = String(text || "").toLowerCase();
  return FAMILIES.filter((family) => family.labels.some((label) => lower.includes(label)));
};

// Retourne null si pas assez d'infos, sinon { state, matched, missing }
// state : "ok" (tout le matériel du DJ est présent), "partial", "unknown".
export const gearCompatibility = (djGearText, venueGearText) => {
  const djFamilies = detect(djGearText);
  const venueFamilies = detect(venueGearText);
  if (djFamilies.length === 0 || venueFamilies.length === 0) return null;

  const venueKeys = new Set(venueFamilies.map((f) => f.key));
  // Les logiciels (Serato/Rekordbox/Traktor) et l'USB ne « manquent » pas à
  // une cabine : seuls les équipements physiques comptent côté manque.
  const HARDWARE = new Set(["cdj", "xdj", "djm", "controller", "turntables"]);
  const djHardware = djFamilies.filter((f) => HARDWARE.has(f.key));
  if (djHardware.length === 0) return null;

  const matched = djHardware.filter((f) => venueKeys.has(f.key)).map((f) => f.name);
  const missing = djHardware.filter((f) => !venueKeys.has(f.key)).map((f) => f.name);

  return {
    state: missing.length === 0 ? "ok" : matched.length > 0 ? "partial" : "none",
    matched,
    missing,
    venue: venueFamilies.map((f) => f.name),
  };
};
