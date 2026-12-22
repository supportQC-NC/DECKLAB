// backend/data/coursScratch.js — cours « Scratch : les fondamentaux » :
// posture, baby scratch, fader, premiers combos. Contenu original DeckLab
// (DEC-036).

const courseData = {
  title: "Scratch : les fondamentaux, de zéro au premier combo",
  slug: "scratch-les-fondamentaux",
  description:
    "Le scratch démystifié : le bon réglage du matériel, la posture et la main sur le disque, le baby scratch, l'entrée du crossfader (forwards, cuts), les premières figures nommées (chirp, transform) et un vrai plan d'entraînement pour enchaîner ton premier combo en rythme.",
  level: "intermediate",
  language: "fr",
  status: "published",
  lessons: [
    // ============================================================ 1
    {
      title: "Matériel, réglages et posture : partir du bon pied",
      duration: 14,
      content: `Le scratch se pratique sur platines vinyles + table, sur la plupart des contrôleurs (jogs tactiles) et sur les lecteurs pro en mode vinyle. Avant la première figure, 15 minutes de réglages t'éviteront des semaines de frustration.

## Les réglages indispensables

- **Mode vinyle ACTIVÉ** (contrôleurs/lecteurs) : le dessus de la jog doit stopper et « gratter » le son, pas le pitcher.
- **La courbe du crossfader en « coupure franche »** (sharp/scratch) : le son doit passer de coupé à plein sur 1-2 millimètres de course. Une courbe douce (mix) rend les figures de fader impossibles. Ce réglage est dans les options de la table/du logiciel.
- **Le son de travail** : le classique « Ahhh » (et son frère « Fresh ») — un son tenu, riche, présent dans tous les packs de scratch (catégorie Scratch Tools de Music Discovery). Charge-le sur le deck GAUCHE (ou celui de ta main non-directrice si tu inverses).
- **Un beat d'entraînement** : un instrumental simple à 85-95 BPM sur l'autre deck. Le scratch EST un instrument rythmique — on apprend par-dessus un beat, dès le premier jour.

## La posture

- Debout de préférence, matériel à hauteur de hanches/nombril.
- **Main disque** (sur le vinyle/la jog) : les doigts reposent détendus sur le disque, le mouvement vient du POIGNET et de l'avant-bras — pas de l'épaule. Amplitude de travail : quelques centimètres.
- **Main fader** : pouce et index autour du crossfader, poignet souple, le geste est une PERCUSSION légère, pas une poussée.

## L'état d'esprit

Le scratch s'apprend comme la batterie : lentement, en boucle, au métronome (ou sur beat). 10 minutes par jour battent 2 heures le dimanche. Et TOUT le monde trouve ça laborieux les deux premières semaines — c'est le passage obligé, pas un signe d'inaptitude.

## Exercice de la leçon

Règle tout (mode vinyle, courbe sharp, « Ahhh » chargé, beat à 90 BPM). Puis, SANS scratcher : pose la main sur le disque, stoppe le son, relâche, laisse-le reprendre. 50 fois, jusqu'à ce que stopper/relâcher soit un geste doux et silencieux (pas de « clonk »). C'est la poignée de main avec ton instrument.`,
      quiz: [
        {
          question: "Quel réglage de crossfader le scratch exige-t-il ?",
          options: [
            "Une courbe franche (sharp) : son plein en 1-2 mm de course",
            "Une courbe douce et progressive",
            "Un crossfader désactivé",
            "Peu importe la courbe",
          ],
          correctIndex: 0,
          explanation:
            "Les figures de fader reposent sur des coupures nettes : la courbe sharp rend le « clic » possible.",
        },
        {
          question: "D'où vient le mouvement de la main disque ?",
          options: [
            "Du poignet et de l'avant-bras, doigts détendus, petite amplitude",
            "De l'épaule, grands mouvements",
            "Des doigts uniquement, crispés",
            "Du coude bloqué",
          ],
          correctIndex: 0,
          explanation:
            "Petite amplitude et poignet souple : la précision et l'endurance viennent de là.",
        },
        {
          question: "Pourquoi s'entraîner par-dessus un beat dès le premier jour ?",
          options: [
            "Le scratch est un instrument rythmique : il se joue EN rythme ou il ne se joue pas",
            "Pour couvrir le bruit des erreurs",
            "Ce n'est pas recommandé",
            "Pour user le crossfader",
          ],
          correctIndex: 0,
          explanation:
            "Scratcher hors rythme n'a aucune valeur musicale : le beat est ton métronome permanent.",
        },
      ],
    },
    // ============================================================ 2
    {
      title: "Le baby scratch : la mère de toutes les figures",
      duration: 16,
      content: `Première vraie figure — et la plus importante de ta vie de scratcheur : TOUTES les autres en découlent. Le crossfader reste OUVERT pour l'instant : main disque uniquement.

## Le geste

Le baby scratch est un aller-retour du disque sur le début du son « Ahhh » :

1. Cale le début du son sous l'aiguille/au point cue.
2. **Pousse** le disque vers l'avant sur ~3-5 cm : le son joue accéléré (« wiki »).
3. **Tire** vers l'arrière de la même distance : le son joue à l'envers (« kiw »).
4. Enchaîne : avant-arrière-avant-arrière, régulier. « wiki-wiki ».

## Les critères de qualité (dans l'ordre)

1. **La régularité** : chaque aller et chaque retour a la MÊME durée. C'est un métronome manuel.
2. **Le placement rythmique** : sur ton beat à 90 BPM, pose un aller-retour PAR TEMPS (noires), en visant les kicks. Puis deux par temps (croches). C'est l'exercice fondamental n°1 du scratch.
3. **Le contrôle de l'amplitude** : petits « wiki » serrés vs grands « wiiiikiiii » amples — les deux, à volonté.
4. **La douceur** : pas de bruit mécanique, pas de crispation. Si l'avant-bras brûle au bout de 2 minutes, secoue la main et détends tout.

## Les variations immédiates

- **Vitesses asymétriques** : aller rapide / retour lent (et l'inverse) — le son « parle » déjà différemment.
- **Le drag** : un retour TRÈS lent et appuyé, son grave et traînant.
- **Jouer avec le point de départ** : scratcher le début du « Ahhh » (attaque franche) vs le milieu (son plus doux) change toute la couleur.

## L'erreur universelle du débutant

Vouloir aller VITE. La vitesse est une conséquence de la régularité, jamais un objectif. Un baby lent, carré, posé sur le beat, vaut cent fois un wiki-wiki frénétique et hors rythme.

## Exercice de la leçon

Au beat à 85-90 BPM, trois blocs de 3 minutes : (1) un baby par temps, pile sur les kicks ; (2) deux par temps, réguliers comme une horloge ; (3) libre — alterne amplitudes et vitesses en RESTANT dans le rythme. Enregistre le bloc 3 et réécoute : est-ce que ça « groove » ? La réponse honnête guide toute la suite.`,
      quiz: [
        {
          question: "Quel est le premier critère de qualité d'un baby scratch ?",
          options: [
            "La régularité : aller et retour de durées égales, posés sur le rythme",
            "La vitesse maximale",
            "Le volume",
            "La complexité",
          ],
          correctIndex: 0,
          explanation:
            "Le baby est un métronome manuel : régularité et placement rythmique avant toute vitesse.",
        },
        {
          question: "Le crossfader intervient-il dans le baby scratch ?",
          options: [
            "Non : il reste ouvert, seule la main disque travaille",
            "Oui, il coupe chaque mouvement",
            "Oui, il reste fermé",
            "Le baby se fait sans les mains",
          ],
          correctIndex: 0,
          explanation:
            "Le baby isole le geste de la main disque ; le fader entrera en scène dans les leçons suivantes.",
        },
        {
          question: "Qu'est-ce que le « drag » ?",
          options: [
            "Un retour très lent et appuyé, au son grave et traînant",
            "Un aller-retour ultra rapide",
            "Une figure de crossfader",
            "Un réglage de la table",
          ],
          correctIndex: 0,
          explanation:
            "Varier la vitesse du retour change la « voix » du scratch : le drag en est l'exemple le plus parlant.",
        },
      ],
    },
    // ============================================================ 3
    {
      title: "La main fader : cuts et forwards",
      duration: 16,
      content: `Entrée en scène de la deuxième main. Le crossfader transforme ton aller-retour continu en NOTES découpées — c'est lui qui fait « parler » le scratch.

## Le geste de base du fader

Position : côté « Ahhh » coupé (crossfader à l'opposé du deck de scratch). Pouce et index posés dessus.

- **Le clic d'ouverture** : une pichenette ouvre le fader ; le pouce (ou le rebond du geste) le referme aussitôt. Le son n'existe que pendant l'ouverture.
- Travaille le clic SEUL, son coupé immobile : ouvre-ferme en rythme sur le beat (1 clic par temps, puis 2). Le fader est une percussion — ce geste doit devenir aussi naturel que taper du doigt sur une table.

## Le forward (ou « cutting »)

La première combinaison des deux mains, et la figure la plus UTILE en mix réel :

1. Pousse le disque vers l'avant, fader OUVERT : « wiki ».
2. Pendant le retour du disque, fader FERMÉ : le retour est silencieux.
3. Résultat : on n'entend QUE les allers — « wik. wik. wik. » — des notes nettes, sans l'aller-retour « brouillon ».

La coordination est contre-intuitive au début (les mains font des choses opposées en même temps) : ralentis EXAGÉRÉMENT, décompose « pousse-ouvert… tire-fermé… », et accélère sur plusieurs jours.

## Les stabs

Variante percussive du forward : pousse le disque d'un coup sec et bref (comme un coup de tampon), fader ouvert seulement sur l'impact. Son : « tch! ». Trois stabs en rythme = déjà une phrase.

## Où ça sert immédiatement (hors battle)

- **Ponctuer une transition** : 2-3 forwards du morceau entrant juste avant de l'ouvrir en grand.
- **Teaser un titre** : couper des bribes du refrain à venir par-dessus l'outro du morceau en cours (combo avec la culture du « teaser » vue dans le cours Mashup).
- **Relancer un drop** : un stab sur le premier temps du drop le souligne.

## Exercice de la leçon

Trois blocs de 4 minutes sur beat : (1) clics de fader seuls, en noires puis croches ; (2) forwards lents décomposés à voix haute (« pousse-ouvert, tire-fermé ») ; (3) 4 forwards + 4 stabs en boucle, en rythme. Objectif de la semaine : le bloc 3 propre à vitesse normale.`,
      quiz: [
        {
          question: "Que produit un forward (cutting) ?",
          options: [
            "On n'entend que les allers du disque, les retours sont coupés par le fader",
            "On n'entend que les retours",
            "Un son continu sans coupure",
            "Un écho automatique",
          ],
          correctIndex: 0,
          explanation:
            "Fader ouvert sur l'aller, fermé sur le retour : des notes nettes à la place de l'aller-retour brut.",
        },
        {
          question: "Comment s'apprend la coordination des deux mains ?",
          options: [
            "En ralentissant exagérément et en décomposant le geste à voix haute",
            "En allant le plus vite possible dès le départ",
            "En n'utilisant qu'une main",
            "Elle est innée ou ne s'apprend pas",
          ],
          correctIndex: 0,
          explanation:
            "Les mains font des gestes opposés simultanés : la décomposition lente construit l'automatisme.",
        },
        {
          question: "Cite un usage immédiat du forward en mix réel.",
          options: [
            "Teaser des bribes du prochain morceau par-dessus l'outro du courant",
            "Remplacer le bass swap",
            "Régler le gain d'entrée",
            "Caler la grille d'un morceau",
          ],
          correctIndex: 0,
          explanation:
            "Quelques coupes du refrain à venir annoncent le titre et créent l'attente — très utilisé en mix urbain et open format.",
        },
      ],
    },
    // ============================================================ 4
    {
      title: "Chirp et transform : tes deux premières figures nommées",
      duration: 17,
      content: `Avec le baby, les cuts et les forwards en place, tu peux attaquer les deux figures « signature » accessibles au niveau fondamental.

## Le chirp

LE son « oiseau » du scratch (« tchip-tchip »), fluide et mélodique. C'est une coordination en MIROIR :

1. Position de départ : fader OUVERT, début du son calé.
2. **Pousse le disque ET ferme le fader** presque simultanément — le fader coupe le son juste après le début de l'aller : « tchi- ».
3. **Tire le disque ET ouvre le fader** simultanément : le retour s'entend : « -ip ».
4. Enchaîne : chaque aller-retour donne « tchip ».

Le secret : le fader se ferme À LA FIN de l'aller et s'ouvre AU DÉBUT du retour. Lent d'abord, le « tchip » apparaît quand les deux mains se synchronisent — un vrai déclic, très gratifiant.

## Le transform

L'effet « robot/haché » : la main disque fait un mouvement LENT et continu, pendant que la main fader HACHE en rythme.

1. Tire (ou pousse) le disque lentement et régulièrement sur 2 temps — comme un drag.
2. Pendant ce mouvement, ouvre-ferme le fader en croches ou doubles-croches régulières.
3. Résultat : le son continu est découpé en tranches rythmiques : « t-t-t-t-t ».

Le transform est la meilleure école de l'INDÉPENDANCE des mains : une main lente et continue, l'autre rapide et percussive. (Si tu joues d'un instrument, la sensation est proche du piano main gauche/main droite.)

## Construire ton vocabulaire

Tu disposes maintenant de : baby, drag, stab, forward, chirp, transform. Six « mots ». Les figures ne valent rien isolées — elles prennent vie en PHRASES :

- Alterne par blocs de 4 temps : 4 babys / 4 forwards / 4 chirps / 1 transform long.
- Laisse des SILENCES : un temps de silence entre deux phrases rend tout plus musical. Les meilleurs scratcheurs « respirent ».
- Vole des phrasés : écoute des solos de scratch (battles, morceaux de turntablism) et essaie d'en reproduire UNE phrase simple à ton niveau.

## Exercice de la leçon

Deux semaines sur cette leçon, c'est normal. Chaque jour, 10 minutes : 3 min de chirps lents, 3 min de transforms en croches, 4 min de phrases libres combinant tout le vocabulaire, AVEC silences, sur beat. Enregistre une minute chaque dimanche : la série d'enregistrements hebdomadaires sera ta plus belle preuve de progression.`,
      quiz: [
        {
          question: "Quelle est la coordination du chirp ?",
          options: [
            "Fermer le fader en fin d'aller, l'ouvrir au début du retour (gestes en miroir)",
            "Fader ouvert en permanence",
            "Fader fermé en permanence",
            "Le disque reste immobile",
          ],
          correctIndex: 0,
          explanation:
            "Le « tchip » naît de cette fermeture/ouverture synchronisée avec l'aller-retour du disque.",
        },
        {
          question: "Qu'est-ce qui caractérise le transform ?",
          options: [
            "Main disque lente et continue, main fader qui hache en rythme",
            "Deux mains rapides sur le disque",
            "Un aller-retour sans fader",
            "Un réglage de courbe",
          ],
          correctIndex: 0,
          explanation:
            "Le transform découpe un mouvement continu en tranches rythmiques : l'école de l'indépendance des mains.",
        },
        {
          question: "Qu'est-ce qui rend un enchaînement de figures musical ?",
          options: [
            "Des phrases structurées par blocs ET des silences pour respirer",
            "Jouer toutes les figures le plus vite possible sans pause",
            "Rester sur une seule figure",
            "Scratcher sans beat",
          ],
          correctIndex: 0,
          explanation:
            "Comme en musique : phrases + respirations. Le silence fait partie du scratch.",
        },
      ],
    },
    // ============================================================ 5
    {
      title: "Scratcher EN MIX : intégrer le scratch à tes sets",
      duration: 15,
      content: `Un scratcheur de chambre scratche sur son beat d'entraînement ; un DJ scratche DANS ses sets, au service de la musique. Cette leçon fait le pont.

## Les trois règles d'intégration

1. **Dans la tonalité… ou percussif** : le « Ahhh » a une hauteur. Sur un morceau mélodique, un son de scratch hors tonalité frotte (cours Mix harmonique !). Solutions : scratcher des sons PERCUSSIFS (pas de hauteur = pas de conflit), utiliser le keyshift sur le sample, ou scratcher des éléments DU morceau lui-même.
2. **Aux bons moments** : le scratch vit dans les INTERSTICES — intros, breaks, outros, 4 derniers temps avant un drop. Scratcher par-dessus le refrain chanté = cacophonie.
3. **La dose** : comme les filtres et les mashups — quelques interventions par set, nettes et placées. Le scratch permanent lasse en 10 minutes.

## Les interventions type (par difficulté)

- **Niveau 1 — la ponctuation** : 2-3 forwards/stabs du morceau ENTRANT pendant l'outro du sortant, juste avant la transition. Simple, propre, immédiatement pro.
- **Niveau 2 — le fill de break** : pendant le break d'un morceau (4-8 temps sans kick), une courte phrase de chirps/transforms, puis silence AVANT le drop. Le drop retombe, la piste repart.
- **Niveau 3 — le mini-solo** : sur une boucle d'instru posée exprès (8-16 temps), une vraie phrase construite. À réserver aux contextes qui s'y prêtent (public hip-hop/funk, moments d'écoute).

## Scratcher avec la bibliothèque

Charge en sampler (ou sur un 3e deck virtuel) 3-4 sons de travail : un « Ahhh », un cri court type sirène/vocal, un son percussif. Les pads de ton matériel permettent souvent de déclencher + scratcher ces samples sans mobiliser un deck de musique. Prépare ce kit UNE fois : il te suit dans tous les sets.

## L'humilité du métier

En soirée généraliste, 90 % du public ne remarque pas une figure complexe — mais 100 % remarque un scratch hors rythme. En public : ne sors QUE ce qui est acquis à 100 % chez toi. La cabine n'est pas une salle d'entraînement.

## Exercice de la leçon

Dans un set enregistré de 30 minutes, place : 3 ponctuations (niveau 1), 1 fill de break (niveau 2). Pas plus. Réécoute : chaque intervention sert-elle le morceau, ou se sert-elle elle-même ? La réponse définit le scratcheur MUSICAL.`,
      quiz: [
        {
          question: "Où le scratch vit-il dans un morceau ?",
          options: [
            "Dans les interstices : intros, breaks, outros — pas sur les refrains chantés",
            "Par-dessus les voix, en permanence",
            "Uniquement sur le drop",
            "N'importe où, tout le temps",
          ],
          correctIndex: 0,
          explanation:
            "Le scratch remplit les espaces laissés par le morceau ; sur les sections vocales, il parasite.",
        },
        {
          question: "Comment éviter qu'un sample de scratch frotte sur un morceau mélodique ?",
          options: [
            "Sons percussifs, keyshift du sample, ou scratcher des éléments du morceau lui-même",
            "Monter le volume du sample",
            "Scratcher plus vite",
            "C'est impossible à éviter",
          ],
          correctIndex: 0,
          explanation:
            "Un son sans hauteur ne frotte pas ; sinon on accorde le sample à la tonalité du morceau.",
        },
        {
          question: "Que sort-on en public ?",
          options: [
            "Uniquement ce qui est acquis à 100 % à la maison",
            "Les figures en cours d'apprentissage, pour progresser",
            "Tout, le public ne fait pas la différence",
            "Rien, jamais de scratch en public",
          ],
          correctIndex: 0,
          explanation:
            "Le public ne voit pas la difficulté, mais entend TOUT ce qui est hors rythme : en cabine, on joue ses acquis.",
        },
      ],
    },
    // ============================================================ 6
    {
      title: "Plan d'entraînement : 8 semaines vers ton premier combo",
      duration: 14,
      content: `Le scratch récompense la régularité comme aucune autre discipline DJ. Voici le programme — 10 à 15 minutes par JOUR, c'est le contrat.

## Semaines 1-2 : la main disque

- Réglages + « poignée de main » (leçon 1), puis baby scratch (leçon 2).
- Chaque session : 3 min babys en noires sur beat, 3 min en croches, 3 min variations (amplitudes, drags), 1 min enregistrée le dernier jour.
- Critère de passage : babys en croches réguliers 2 minutes sans décrocher du beat.

## Semaines 3-4 : la main fader

- Clics seuls, puis forwards et stabs (leçon 3).
- Décomposition lente OBLIGATOIRE les 3 premiers jours — la vitesse viendra seule.
- Critère : 4 forwards + 4 stabs en boucle, propres, à tempo.

## Semaines 5-6 : les figures nommées

- Chirps (semaine 5), transforms (semaine 6) — leçon 4.
- Toujours sur beat, toujours lent d'abord.
- Critère : 8 temps de chirps + 8 temps de transform enchaînés sans pause.

## Semaines 7-8 : le combo et l'intégration

- **Ton premier combo (16 temps)** : 4 temps de babys → 4 de forwards → 4 de chirps → 2 de transform → 2 de SILENCE. Répété jusqu'à fluidité.
- Intégration en mix (leçon 5) : ponctuations et un fill de break dans tes sets d'entraînement.
- Enregistrement final : ton combo sur beat, comparé à l'enregistrement de la semaine 2. La différence est ta récompense.

## Entretenir (à vie)

Après le programme : 5 minutes de scratch en échauffement de CHAQUE session de mix suffisent à entretenir et progresser lentement. Le scratch est un capital : il fructifie ou s'érode, jamais neutre.

## Pour aller plus loin

Le turntablism complet (flares, crabs, beat juggling) dépasse ce cours de fondamentaux — il arrivera dans l'Academy. D'ici là : les packs Scratch Tools de Music Discovery pour varier les sons, le métronome et le Générateur de routines DeckLab pour structurer les sessions, et surtout : le beat, le beat, le beat.

## Exercice final

Exécute et enregistre le combo de 16 temps. Puis rejoue-le en DOUBLANT les silences (4 temps au lieu de 2). Écoute les deux versions : laquelle groove le plus ? (Indice : les silences ne sont pas du vide — c'est du phrasé.) Bienvenue dans le club des scratcheurs musicaux.`,
      quiz: [
        {
          question: "Quel est le contrat d'entraînement du programme scratch ?",
          options: [
            "10 à 15 minutes par jour, tous les jours, pendant 8 semaines",
            "4 heures tous les dimanches",
            "Une session par mois",
            "S'entraîner uniquement en soirée",
          ],
          correctIndex: 0,
          explanation:
            "Comme un instrument : la répétition quotidienne courte construit la coordination fine.",
        },
        {
          question: "De quoi est fait le premier combo de 16 temps ?",
          options: [
            "Babys, forwards, chirps, transform… et du silence",
            "Uniquement de transforms rapides",
            "De 16 figures différentes",
            "De scratch sans beat",
          ],
          correctIndex: 0,
          explanation:
            "4+4+4+2 temps de figures + 2 temps de silence : une phrase complète qui respire.",
        },
        {
          question: "Comment entretient-on le scratch après le programme ?",
          options: [
            "5 minutes en échauffement de chaque session de mix",
            "On arrête, c'est acquis pour toujours",
            "Un stage par an suffit",
            "En regardant des vidéos",
          ],
          correctIndex: 0,
          explanation:
            "Le scratch est une motricité fine : un entretien court mais régulier le fait fructifier.",
        },
      ],
    },
  ],
};

export default courseData;
