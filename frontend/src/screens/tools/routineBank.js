// screens/tools/routineBank.js — banque d'exercices du générateur de routines
// (DEC-022). Contenu pédagogique réel, bilingue. minutes = durée conseillée.
// level: 1 débutant, 2 intermédiaire, 3 avancé. focus: transitions|eq|harmonic|scratch|general

const BANK = [
  // ===== Échauffements =====
  { id: "w1", warmup: true, level: 1, focus: "general", minutes: 5,
    fr: "Échauffement : calez 3 morceaux au BPM à l'oreille, sync coupé, sans toucher à la waveform.",
    en: "Warm-up: beatmatch 3 tracks by ear, sync off, without looking at the waveform." },
  { id: "w2", warmup: true, level: 2, focus: "general", minutes: 5,
    fr: "Échauffement : 5 minutes de mix libre en n'utilisant qu'une seule oreille au casque (pré-écoute).",
    en: "Warm-up: 5 minutes of free mixing using only one ear on the headphones (cueing)." },

  // ===== Transitions =====
  { id: "t1", level: 1, focus: "transitions", minutes: 10,
    fr: "Transitions de 16 mesures : enchaînez 4 morceaux en entrant toujours sur un premier temps, fondu progressif au fader.",
    en: "16-bar transitions: chain 4 tracks always coming in on a downbeat, gradual fader blend." },
  { id: "t2", level: 2, focus: "transitions", minutes: 10,
    fr: "Coupes franches : travaillez le cut sur le premier temps du drop, 10 répétitions sur 2 morceaux que vous connaissez par cœur.",
    en: "Clean cuts: practice cutting on the drop's downbeat, 10 reps on 2 tracks you know by heart." },
  { id: "t3", level: 2, focus: "transitions", minutes: 15,
    fr: "Boucles de sortie : utilisez une boucle de 4 mesures pour prolonger un outro trop court et poser votre transition.",
    en: "Exit loops: use a 4-bar loop to extend a short outro and lay down your transition." },
  { id: "t4", level: 3, focus: "transitions", minutes: 15,
    fr: "Double drop : alignez deux drops à la mesure près. Préparez les points cue, 5 tentatives, enregistrez-vous.",
    en: "Double drop: align two drops to the bar. Prepare cue points, 5 attempts, record yourself." },

  // ===== EQ =====
  { id: "e1", level: 1, focus: "eq", minutes: 10,
    fr: "Échange de basses : pendant une transition, ne laissez jamais deux basses jouer ensemble — basse A coupée quand basse B entre.",
    en: "Bass swap: during a transition, never let two basslines play together — cut bass A as bass B comes in." },
  { id: "e2", level: 2, focus: "eq", minutes: 10,
    fr: "Mix au EQ seul : enchaînez 3 morceaux en ne touchant que les EQ (faders à fond), aucune coupe.",
    en: "EQ-only mixing: blend 3 tracks touching only the EQs (faders up), no cuts." },
  { id: "e3", level: 3, focus: "eq", minutes: 15,
    fr: "Sculpture fréquentielle : superposez deux morceaux 32 mesures en répartissant les fréquences (l'un garde les basses, l'autre les aigus), inversez à mi-course.",
    en: "Frequency carving: layer two tracks for 32 bars splitting the spectrum (one keeps lows, the other highs), swap halfway." },

  // ===== Mix harmonique =====
  { id: "h1", level: 1, focus: "harmonic", minutes: 10,
    fr: "Chemin Camelot : construisez une mini-playlist de 5 morceaux en ne bougeant que de ±1 sur la roue, mixez-la.",
    en: "Camelot path: build a 5-track mini playlist moving only ±1 on the wheel, then mix it." },
  { id: "h2", level: 2, focus: "harmonic", minutes: 10,
    fr: "Relatives : travaillez 3 transitions mineur→majeur (8A→8B par ex.) et écoutez le changement d'ambiance.",
    en: "Relatives: practice 3 minor→major transitions (e.g. 8A→8B) and listen to the mood shift." },
  { id: "h3", level: 3, focus: "harmonic", minutes: 15,
    fr: "Energy boost maîtrisé : placez deux transitions +2 (ex. 8A→10A) dans un set de 20 minutes, aux moments de montée uniquement.",
    en: "Controlled energy boost: place two +2 transitions (e.g. 8A→10A) in a 20-minute set, only at build-up moments." },

  // ===== Scratch =====
  { id: "s1", level: 1, focus: "scratch", minutes: 10,
    fr: "Baby scratch : métronome à 90 BPM, baby scratch en noires puis en croches, 5 minutes par main.",
    en: "Baby scratch: metronome at 90 BPM, baby scratch on quarter then eighth notes, 5 minutes per hand." },
  { id: "s2", level: 2, focus: "scratch", minutes: 10,
    fr: "Chirp : décomposez le mouvement fader+plateau au ralenti, puis enchaînez 8 chirps propres en rythme.",
    en: "Chirp: break down the fader+platter motion slowly, then chain 8 clean chirps in rhythm." },
  { id: "s3", level: 3, focus: "scratch", minutes: 15,
    fr: "Combos : alternez baby / chirp / transform sur 8 mesures, en boucle, en gardant le groove du morceau.",
    en: "Combos: alternate baby / chirp / transform over 8 bars, looped, keeping the track's groove." },

  // ===== Général =====
  { id: "g1", level: 1, focus: "general", minutes: 10,
    fr: "Gain staging : réglez le gain de 5 morceaux pour des VU identiques, sans écrêter, à l'oreille puis au vumètre.",
    en: "Gain staging: set the gain of 5 tracks for identical VU levels, no clipping, by ear then by meter." },
  { id: "g2", level: 2, focus: "general", minutes: 15,
    fr: "Set imposé : mixez 15 minutes avec uniquement 6 morceaux tirés au hasard dans votre bibliothèque.",
    en: "Forced set: mix 15 minutes with only 6 tracks picked at random from your library." },
  { id: "g3", level: 3, focus: "general", minutes: 15,
    fr: "Enregistrement critique : enregistrez 15 minutes de mix, réécoutez en notant chaque transition sur 10, refaites la pire.",
    en: "Critical recording: record a 15-minute mix, listen back grading each transition out of 10, redo the worst one." },

  // ===== Retour au calme =====
  { id: "c1", cooldown: true, level: 1, focus: "general", minutes: 5,
    fr: "Pour finir : un mix libre de 5 minutes, juste pour le plaisir — sans objectif.",
    en: "To finish: 5 minutes of free mixing, just for fun — no goal." },
];

export default BANK;
