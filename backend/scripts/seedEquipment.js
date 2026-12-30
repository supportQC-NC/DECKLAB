// scripts/seedEquipment.js — catalogue de départ DJ Equipment (DEC-084).
// 14 références RÉELLES avec leurs specs publiques de base (sources :
// pages produits officielles). Upsert par slug — relançable sans doublon.
// Usage : npm run equipment:seed
import "../loadEnv.js";
import mongoose from "mongoose";
import Equipment from "../models/EquipmentModel.js";

const ITEMS = [
  {
    slug: "pioneer-dj-ddj-flx4",
    name: "DDJ-FLX4",
    brand: "Pioneer DJ",
    category: "controller",
    level: "beginner",
    priceEur: 329,
    description:
      "Le contrôleur 2 voies de référence pour débuter : compatible **rekordbox** et **Serato DJ Lite** (licences incluses), USB-C, sortie RCA. Les Smart Fader et Smart CFX aident à réussir ses premières transitions. Fonctionne aussi avec un smartphone (djay).",
    specs: [
      { label: "Voies", value: "2" },
      { label: "Logiciels", value: "rekordbox, Serato DJ Lite (Pro en option)" },
      { label: "Connexion", value: "USB-C (alimenté par bus)" },
      { label: "Sorties", value: "RCA, casque mini-jack" },
      { label: "Poids", value: "2,1 kg" },
    ],
    officialUrl: "https://www.pioneerdj.com/fr-fr/product/controller/ddj-flx4/black/overview/",
  },
  {
    slug: "pioneer-dj-ddj-flx10",
    name: "DDJ-FLX10",
    brand: "Pioneer DJ",
    category: "controller",
    level: "pro",
    priceEur: 1699,
    description:
      "Contrôleur 4 voies haut de gamme pour rekordbox et Serato DJ Pro, pensé pour la séparation de stems : pads Track Separation, Mix Point Link, jogs full size avec écran central, sorties XLR et zone booth.",
    specs: [
      { label: "Voies", value: "4" },
      { label: "Logiciels", value: "rekordbox, Serato DJ Pro" },
      { label: "Stems", value: "Track Separation en direct (vocal / batterie / instru)" },
      { label: "Sorties", value: "XLR, RCA, booth TRS" },
      { label: "Poids", value: "6,7 kg" },
    ],
    officialUrl: "https://www.pioneerdj.com/fr-fr/product/controller/ddj-flx10/black/overview/",
  },
  {
    slug: "pioneer-dj-cdj-3000",
    name: "CDJ-3000",
    brand: "Pioneer DJ",
    category: "turntable",
    level: "pro",
    priceEur: 2499,
    description:
      "Le lecteur multimédia standard des clubs et festivals : écran tactile 9\", 8 Hot Cues, Key Sync/Key Shift, jog avec écran central, lecture USB/réseau Pro DJ Link. C'est la machine qu'on retrouve dans la majorité des cabines professionnelles.",
    specs: [
      { label: "Écran", value: "Tactile 9 pouces" },
      { label: "Hot Cues", value: "8" },
      { label: "Sources", value: "USB, Pro DJ Link (réseau), rekordbox CloudDirectPlay" },
      { label: "Sorties", value: "RCA + numérique coaxiale" },
      { label: "Poids", value: "5,3 kg" },
    ],
    officialUrl: "https://www.pioneerdj.com/fr-fr/product/player/cdj-3000/black/overview/",
  },
  {
    slug: "technics-sl-1200mk7",
    name: "SL-1200MK7",
    brand: "Technics",
    category: "turntable",
    level: "intermediate",
    priceEur: 1099,
    description:
      "La platine vinyle légendaire, réédition moderne : entraînement direct sans fer (coreless), couple élevé, pitch ±8 % ou ±16 %, démarrage/arrêt réglables. L'outil historique du scratch et du mix vinyle.",
    specs: [
      { label: "Entraînement", value: "Direct drive coreless" },
      { label: "Pitch", value: "±8 % / ±16 %" },
      { label: "Vitesses", value: "33⅓ / 45 tours (78 en option)" },
      { label: "Poids", value: "9,6 kg" },
    ],
    officialUrl: "https://www.technics.com/fr/produits/platines/sl-1200mk7.html",
  },
  {
    slug: "pioneer-dj-djm-a9",
    name: "DJM-A9",
    brand: "Pioneer DJ",
    category: "mixer",
    level: "pro",
    priceEur: 2899,
    description:
      "Table de mixage club 4 voies, successeure de la DJM-900NXS2 : convertisseurs ESS 32 bits, Beat FX avec écran dédié, Sound Color FX, double sortie casque, carte son USB double et Bluetooth d'appoint.",
    specs: [
      { label: "Voies", value: "4 + micro dédié" },
      { label: "Effets", value: "14 Beat FX, 6 Sound Color FX" },
      { label: "Connectique", value: "2× USB-B, USB-C, Pro DJ Link, XLR" },
      { label: "Poids", value: "8,6 kg" },
    ],
    officialUrl: "https://www.pioneerdj.com/fr-fr/product/mixer/djm-a9/black/overview/",
  },
  {
    slug: "allen-heath-xone-96",
    name: "Xone:96",
    brand: "Allen & Heath",
    category: "mixer",
    level: "pro",
    priceEur: 2199,
    description:
      "Mixer analogique 6 voies culte de la scène techno/house : double filtre VCF avec résonance, EQ 4 bandes, double carte son 32 canaux, boucles d'envoi/retour pour effets externes. Un son analogique réputé chaud.",
    specs: [
      { label: "Voies", value: "6 (analogiques)" },
      { label: "Filtres", value: "2× VCF (LPF/BPF/HPF) avec résonance" },
      { label: "EQ", value: "4 bandes" },
      { label: "Carte son", value: "Double USB 32 canaux" },
    ],
    officialUrl: "https://www.allen-heath.com/hardware/xone-series/xone96/",
  },
  {
    slug: "pioneer-dj-plx-crss12",
    name: "PLX-CRSS12",
    brand: "Pioneer DJ",
    category: "turntable",
    level: "pro",
    priceEur: 1399,
    description:
      "Platine hybride unique : vinyle classique ET contrôle DVS sans cellule (MAGVEL CLAMP) pour rekordbox et Serato. Pads de performance intégrés, pitch ±8/16/50 %. Le pont entre le toucher vinyle et les bibliothèques numériques.",
    specs: [
      { label: "Entraînement", value: "Direct drive, couple élevé" },
      { label: "DVS", value: "Contrôle numérique sans cellule (rekordbox / Serato)" },
      { label: "Pads", value: "8 (Hot Cue, Sampler…)" },
      { label: "Poids", value: "12,6 kg" },
    ],
    officialUrl: "https://www.pioneerdj.com/fr-fr/product/turntable/plx-crss12/black/overview/",
  },
  {
    slug: "rane-seventy-two-mkii",
    name: "Seventy-Two MKII",
    brand: "RANE",
    category: "mixer",
    level: "pro",
    priceEur: 1899,
    description:
      "La table de battle 2 voies de référence du scratch (DMC, Red Bull 3Style) : écran tactile central, faders magnétiques MAG FOUR sans contact, 16 pads Akai Pro, double USB pour le passage de DJ. Pensée pour Serato DJ Pro.",
    specs: [
      { label: "Voies", value: "2 (battle)" },
      { label: "Crossfader", value: "MAG FOUR magnétique sans contact" },
      { label: "Pads", value: "16 (Akai Pro)" },
      { label: "Logiciel", value: "Serato DJ Pro" },
    ],
    officialUrl: "https://www.rane.com/seventy-two-mkii.html",
  },
  {
    slug: "serato-dj-pro",
    name: "Serato DJ Pro",
    brand: "Serato",
    category: "software",
    level: "intermediate",
    priceEur: 11,
    description:
      "Logiciel DJ de référence du scratch et de l'open format : moteur d'analyse BPM/clé réputé, Stems en temps réel, Smart Crates, DVS. Abonnement (~11 €/mois) ou licence perpétuelle ; version Lite gratuite avec le matériel compatible.",
    specs: [
      { label: "Plateformes", value: "Windows, macOS" },
      { label: "Stems", value: "Oui (temps réel)" },
      { label: "DVS", value: "Oui (licence ou matériel compatible)" },
      { label: "Tarif", value: "Abonnement mensuel ou licence ; prix indicatif /mois" },
    ],
    officialUrl: "https://serato.com/dj/pro",
    docUrl: "https://support.serato.com/",
  },
  {
    slug: "rekordbox",
    name: "rekordbox",
    brand: "AlphaTheta / Pioneer DJ",
    category: "software",
    level: "beginner",
    priceEur: 0,
    description:
      "L'écosystème Pioneer DJ : préparation de bibliothèque (analyse BPM/clé, grilles, Hot Cues) et export USB pour les CDJ du monde entier. Mode Performance gratuit avec le matériel compatible ; plans payants pour le cloud et le DVS.",
    specs: [
      { label: "Plateformes", value: "Windows, macOS, iOS/Android (mobile)" },
      { label: "Export", value: "USB pour CDJ/XDJ (standard des clubs)" },
      { label: "Cloud", value: "CloudDirectPlay, synchro Dropbox (plans payants)" },
      { label: "Tarif", value: "Gratuit avec matériel ; plans Core/Creative payants" },
    ],
    officialUrl: "https://rekordbox.com/fr/",
    docUrl: "https://rekordbox.com/fr/support/",
  },
  {
    slug: "native-instruments-traktor-pro-4",
    name: "Traktor Pro 4",
    brand: "Native Instruments",
    category: "software",
    level: "intermediate",
    priceEur: 119,
    description:
      "Le logiciel des DJ créatifs : Stems natifs, Pattern Player, Remix Decks, Flexible Beatgrids pour la musique à tempo variable. Licence perpétuelle, DVS avec les vinyles Traktor Scratch.",
    specs: [
      { label: "Plateformes", value: "Windows, macOS" },
      { label: "Stems", value: "Oui (séparation intégrée)" },
      { label: "Licence", value: "Perpétuelle" },
    ],
    officialUrl: "https://www.native-instruments.com/fr/products/traktor/dj-software/traktor-pro-4/",
  },
  {
    slug: "pioneer-dj-hdj-x10",
    name: "HDJ-X10",
    brand: "Pioneer DJ",
    category: "accessory",
    level: "pro",
    priceEur: 349,
    description:
      "Casque DJ haut de gamme : transducteurs 50 mm, construction certifiée MIL-SPEC (résistance aux chocs), coussinets nano-coating anti-transpiration, câbles droit et spiralé détachables.",
    specs: [
      { label: "Transducteurs", value: "50 mm" },
      { label: "Réponse", value: "5 Hz – 40 kHz" },
      { label: "Poids", value: "330 g (sans câble)" },
    ],
    officialUrl: "https://www.pioneerdj.com/fr-fr/product/headphones/hdj-x10/black/overview/",
  },
  {
    slug: "pioneer-dj-opus-quad",
    name: "OPUS-QUAD",
    brand: "Pioneer DJ",
    category: "controller",
    level: "pro",
    priceEur: 3299,
    description:
      "Système tout-en-un 4 voies autonome au design singulier : écran tactile 10,1\", lecture USB/SD/CloudDirectPlay sans ordinateur, compatible rekordbox et Serato, sorties XLR + booth. La cabine complète sans laptop.",
    specs: [
      { label: "Voies", value: "4 (autonome, sans ordinateur)" },
      { label: "Écran", value: "Tactile 10,1 pouces" },
      { label: "Sources", value: "USB ×3, SD, Wi-Fi (cloud)" },
      { label: "Poids", value: "9,3 kg" },
    ],
    officialUrl: "https://www.pioneerdj.com/fr-fr/product/all-in-one-system/opus-quad/black/overview/",
  },
  {
    slug: "jbl-eon715",
    name: "EON715",
    brand: "JBL",
    category: "speakers",
    level: "intermediate",
    priceEur: 579,
    description:
      "Enceinte amplifiée 15\" polyvalente pour petites salles et événements : 1300 W crête, DSP avec ducking automatique, Bluetooth pour le contrôle et le streaming, pôle 36 mm ou utilisation en retour.",
    specs: [
      { label: "Haut-parleur", value: "15 pouces + moteur 1,5\"" },
      { label: "Amplification", value: "1300 W crête (classe D)" },
      { label: "SPL max", value: "127 dB" },
      { label: "Poids", value: "17,5 kg" },
    ],
    officialUrl: "https://jblpro.com/products/eon715",
  },
];

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  let created = 0;
  let updated = 0;
  for (const item of ITEMS) {
    const result = await Equipment.updateOne(
      { slug: item.slug },
      { $set: { ...item, published: true } },
      { upsert: true }
    );
    if (result.upsertedCount) created += 1;
    else updated += 1;
  }
  console.log(`✅ Matériel : ${created} créé(s), ${updated} mis à jour — ${ITEMS.length} fiches.`);
  await mongoose.disconnect();
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
