// backend/scripts/applyAcademyFinitions.js — finitions Academy (DEC-038) :
// pose les covers SVG originales et les « Ce que tu sauras faire » (outcomes)
// sur les cours qui n'en ont pas. Idempotent : ne remplace jamais une cover
// ou des outcomes déjà définis (les réglages admin priment).
// Usage : npm run academy:finitions
import "../loadEnv.js";
import "../config/dnsFix.js";
import mongoose from "mongoose";
import Course from "../models/CourseModel.js";

const COVERS = "/uploads/academy/covers";

const FINITIONS = [
  {
    slug: "bases-du-djing-premier-mix",
    cover: `${COVERS}/bases-du-djing.svg`,
    outcomes: [
      "Comprendre le rôle du DJ et parler son vocabulaire",
      "Brancher et régler n'importe quelle configuration (contrôleur, CDJ, vinyle)",
      "Lire un morceau : BPM, temps forts et phrases de 32 temps",
      "Préparer le morceau suivant au casque en moins de 45 secondes",
      "Réussir un fondu enchaîné propre, sans saut de volume",
      "Suivre un plan d'entraînement de 30 jours jusqu'à ton premier set",
    ],
  },
  {
    slug: "beatmatching-a-l-oreille",
    cover: `${COVERS}/beatmatching.svg`,
    outcomes: [
      "Reconnaître à l'oreille lequel des deux morceaux est en avance",
      "Lancer un morceau pile sur le temps fort",
      "Corriger un décalage à la jog wheel sans sur-corriger",
      "Égaliser les vitesses au pitch, BPM masqués",
      "Caler deux morceaux en moins de 90 secondes, écran éteint",
    ],
  },
  {
    slug: "mixer-propre-gain-eq",
    cover: `${COVERS}/mixer-propre.svg`,
    outcomes: [
      "Régler le gain de chaque morceau au vumètre, sans saut de volume",
      "Répartir deux morceaux dans le spectre avec l'EQ 3 bandes",
      "Exécuter un bass swap net, pile sur le temps fort",
      "Utiliser les filtres avec goût (sorties, montées, respirations)",
      "Sortir un signal propre qui ne sature jamais, et protéger tes oreilles",
    ],
  },
  {
    slug: "mix-harmonique-pratique",
    cover: `${COVERS}/mix-harmonique.svg`,
    outcomes: [
      "Comprendre pourquoi deux morceaux « frottent » ou se marient",
      "Lire la roue Camelot et les notations Open Key sans solfège",
      "Analyser, vérifier et taguer toute ta bibliothèque",
      "Appliquer les règles ±1, relative, +2 et +7 — et savoir les casser",
      "Construire un set harmonique complet avec poches et jokers",
    ],
  },
  {
    slug: "construire-un-mashup",
    cover: `${COVERS}/mashup.svg`,
    outcomes: [
      "Connaître le cadre légal du mashup et les bonnes sources",
      "Choisir un couple acapella/instru compatible (BPM ET tonalité)",
      "Préparer des fichiers propres : grilles, cues, plan structurel",
      "Monter un mashup en live sur deux decks ou proprement en studio",
      "Construire la montée vocale et placer tes mashups dans un set",
    ],
  },
  {
    slug: "mixer-tous-les-styles",
    cover: `${COVERS}/tous-les-styles.svg`,
    outcomes: [
      "Adapter ta technique à la grammaire de chaque style",
      "Tenir un flux house/techno aux EQ et blends longs",
      "Enchaîner l'urbain au cut, à l'écho-out et aux doubles",
      "Faire monter une soirée afro/caribéenne par paliers de tempo",
      "Changer de style et de tempo sans vider la piste (4 types de ponts)",
    ],
  },
  {
    slug: "mixer-en-soiree-lire-le-public",
    cover: `${COVERS}/mixer-en-soiree.svg`,
    outcomes: [
      "Réussir un warm-up qui prépare la salle sans griller tes bombes",
      "Lire la piste en temps réel et réagir aux signaux d'alerte",
      "Construire l'énergie d'une nuit entière en vagues",
      "Gérer les demandes du public avec diplomatie",
      "Survivre aux pannes et boucler chaque date en professionnel",
    ],
  },
  {
    slug: "enchainements-et-phrase-musical",
    titleRegex: /Enchaînements\s*&\s*phrasé/i,
    cover: `${COVERS}/enchainements.svg`,
    outcomes: [
      "Compter les phrases de 8, 16 et 32 temps sans réfléchir",
      "Reconnaître intro, build, drop, break et outro à l'oreille",
      "Lancer le morceau suivant au bon endroit de la structure",
      "Maîtriser cuts, swaps, double drops et sorties de secours",
      "Suivre un plan d'entraînement de 4 semaines sur le phrasé",
    ],
  },
  {
    slug: "prise-en-main-ddj-grv6",
    cover: null, // garde son schéma pédagogique comme cover
    outcomes: [
      "Identifier les 5 grandes zones de la DDJ-GRV6 (et de tout contrôleur)",
      "Brancher, charger et pré-écouter sans fausse manœuvre",
      "Utiliser transport, jog wheels, tempo et table de mixage",
      "Exploiter pads, boucles, Beat FX et Groove Circuit",
      "Enchaîner ta première session complète sur la GRV6",
    ],
  },
];

try {
  await mongoose.connect(process.env.MONGO_URI);

  for (const finition of FINITIONS) {
    let course = await Course.findOne({ slug: finition.slug });
    if (!course && finition.titleRegex) {
      course = await Course.findOne({ title: finition.titleRegex });
    }
    if (!course) {
      console.log(`? ${finition.slug} introuvable — ignoré.`);
      continue;
    }
    const changes = [];
    if (finition.cover && !course.coverImage) {
      course.coverImage = finition.cover;
      changes.push("cover");
    }
    if (!course.outcomes?.length && finition.outcomes?.length) {
      course.outcomes = finition.outcomes;
      changes.push(`${finition.outcomes.length} outcomes`);
    }
    if (changes.length) {
      await course.save();
      console.log(`✅ ${course.slug} : ${changes.join(" + ")}`);
    } else {
      console.log(`= ${course.slug} : déjà complet (conservé).`);
    }
  }

  console.log("Finitions appliquées.");
  process.exit(0);
} catch (error) {
  console.error(`Erreur : ${error.message}`);
  process.exit(1);
}
