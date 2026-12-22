// backend/data/coursBeatmatching.js — cours « Beatmatching à l'oreille » :
// se libérer du SYNC, caler deux morceaux à la main. Contenu original
// DeckLab (DEC-036).

const courseData = {
  title: "Beatmatching : caler deux morceaux à l'oreille",
  slug: "beatmatching-a-l-oreille",
  description:
    "La compétence qui sépare ceux qui appuient sur SYNC de ceux qui n'en ont pas besoin : entendre un décalage, le corriger à la jog wheel et au pitch, et caler n'importe quels morceaux à l'oreille — sur contrôleur, CDJ ou vinyle.",
  level: "intermediate",
  language: "fr",
  status: "published",
  lessons: [
    // ============================================================ 1
    {
      title: "Pourquoi apprendre sans SYNC en 2026 ?",
      duration: 12,
      content: `Soyons honnêtes : le bouton SYNC fonctionne très bien, et des DJs professionnels l'utilisent sans complexe. Alors pourquoi ce cours ?

## Les vraies raisons (pas le snobisme)

1. **Le SYNC se trompe.** Grille mal analysée, morceau live ou ancien enregistré sans métronome, passage ternaire… quand la grille est fausse, le SYNC cale deux morceaux SUR une erreur. Si tu n'entends pas le problème, tu ne peux pas le corriger.
2. **Tout le matériel n'a pas de SYNC.** Platines vinyles, vieux CDJ en club, matériel d'un autre DJ en soirée partagée… Le jour où tu joues ailleurs que chez toi, ton oreille est ton seul filet.
3. **L'oreille rythmique sert à TOUT.** Lancer sur le temps, couper proprement, poser un acapella, scratcher en rythme : tout repose sur la même perception que le beatmatching entraîne.
4. **La confiance.** Savoir qu'on peut rattraper n'importe quelle situation à la main change complètement la sérénité derrière les platines.

## Ce que tu sauras faire à la fin

- Identifier À L'OREILLE lequel des deux morceaux est en avance.
- Corriger un décalage ponctuel à la jog wheel (le « nudge »).
- Égaliser les vitesses au fader de pitch, sans regarder les BPM affichés.
- Caler deux morceaux en moins de 30 secondes, écran éteint.

## L'état d'esprit

Le beatmatching est un sport : 10 minutes par jour pendant un mois valent mieux que tout comprendre intellectuellement. Les leçons de ce cours sont courtes et les exercices, progressifs. Accroche-toi la première semaine : c'est frustrant, puis un déclic se produit — chez tout le monde.

## Exercice de la leçon

Active le SYNC sur deux morceaux, puis DÉSACTIVE-le et décale volontairement le pitch d'un deck de +2 %. Écoute 30 secondes : voilà le son du « galop » que tu vas apprendre à corriger. Sache le reconnaître avant de vouloir le réparer.`,
      quiz: [
        {
          question: "Quelle est la meilleure raison d'apprendre le beatmatching manuel ?",
          options: [
            "Savoir entendre et corriger quand le SYNC ou la grille se trompent",
            "Le SYNC est interdit en club",
            "C'est plus rapide que le SYNC dans tous les cas",
            "Pour impressionner les autres DJs",
          ],
          correctIndex: 0,
          explanation:
            "Le SYNC dépend de la grille d'analyse : quand elle est fausse, seule l'oreille détecte et corrige le problème.",
        },
        {
          question: "Comment appelle-t-on le son de deux kicks décalés ?",
          options: [
            "Le galop",
            "Le drop",
            "Le phasing",
            "La résonance",
          ],
          correctIndex: 0,
          explanation:
            "Deux kicks presque alignés produisent un « ga-lop » caractéristique — le signal d'alarme du DJ.",
        },
        {
          question: "Quelle approche fait progresser le plus vite en beatmatching ?",
          options: [
            "10 minutes de pratique quotidienne pendant un mois",
            "Lire la théorie sans pratiquer",
            "Une session de 8 heures une fois",
            "Regarder les BPM affichés à l'écran",
          ],
          correctIndex: 0,
          explanation:
            "C'est un entraînement de perception : la répétition quotidienne courte crée le déclic.",
        },
      ],
    },
    // ============================================================ 2
    {
      title: "Entendre le décalage : avance ou retard ?",
      duration: 16,
      content: `Avant de toucher quoi que ce soit, il faut répondre à UNE question : lequel des deux morceaux est en avance ? Toute la correction découle de cette écoute.

## Les trois sons du décalage

1. **Le flam** (décalage minuscule) : les deux kicks tombent presque ensemble — on entend un kick « doublé », comme un claquement épaissi. « t-poum ».
2. **Le galop** (décalage moyen) : « ga-lop, ga-lop » — les kicks alternent de façon audible.
3. **La bouillie** (gros décalage ou vitesses différentes) : plus rien n'est aligné, le rythme est illisible. Dans ce cas on ne corrige pas : on relance proprement le morceau au point cue.

## Identifier QUI est en avance

C'est LE point dur du beatmatching, et voici la méthode qui marche :

- Au casque, concentre-toi sur le morceau que tu prépares (deck B). La salle joue le deck A.
- Écoute la PAIRE de kicks : si le kick de B tombe AVANT celui de A, B est en avance (il faut le freiner). S'il tombe APRÈS, B est en retard (il faut le pousser).
- Au début, tu n'y arriveras pas à tous les coups. Astuce d'apprentissage : pousse FRANCHEMENT la jog de B vers l'avant. Si le galop s'aggrave, B était déjà en avance ; s'il s'améliore, B était en retard. Cette « correction-test » éduque l'oreille très vite.

## Le réflexe « kick seul »

Pendant l'apprentissage, coupe les aigus et médiums des deux morceaux au casque (ou choisis des passages d'intro/outro où seul le rythme joue) : isoler les kicks simplifie l'écoute à l'extrême. Tu réintroduiras la musique complète ensuite.

## Exercice de la leçon

Deux morceaux calés au même BPM (pitch identique, SYNC off). Décale volontairement B à la jog, puis réponds à voix haute : « avance » ou « retard » — et vérifie avec la correction-test. 20 répétitions par session. Quand tu dépasses 8 bonnes réponses sur 10, passe à la leçon suivante.`,
      quiz: [
        {
          question: "Qu'est-ce que le « flam » ?",
          options: [
            "Un décalage minuscule : les kicks tombent presque ensemble, son doublé",
            "Un effet d'écho de la table",
            "Un genre musical",
            "Le nom du crossfader",
          ],
          correctIndex: 0,
          explanation:
            "Le flam (« t-poum ») signale un micro-décalage : une petite poussée de jog suffit à le résorber.",
        },
        {
          question: "Que faire face à une « bouillie » rythmique complète ?",
          options: [
            "Relancer proprement le morceau préparé depuis son point cue",
            "Monter le volume pour couvrir",
            "Corriger patiemment à la jog pendant 2 minutes",
            "Éteindre le contrôleur",
          ],
          correctIndex: 0,
          explanation:
            "Au-delà d'un certain décalage, corriger prend plus de temps que relancer au point cue : on repart propre.",
        },
        {
          question: "À quoi sert la « correction-test » (pousser franchement la jog) ?",
          options: [
            "Si le galop empire, le deck était en avance ; s'il s'améliore, il était en retard",
            "À accélérer définitivement le morceau",
            "À tester le volume du casque",
            "À rien, il ne faut jamais toucher la jog",
          ],
          correctIndex: 0,
          explanation:
            "C'est un moyen d'apprentissage : la réaction du galop à une poussée connue t'apprend à identifier le sens du décalage.",
        },
      ],
    },
    // ============================================================ 3
    {
      title: "Lancer sur le temps : le départ parfait",
      duration: 14,
      content: `La moitié des problèmes de calage viennent d'un départ raté. Un morceau lancé PILE sur le temps, à la bonne vitesse, n'a presque pas besoin de correction.

## Poser un bon point cue

- Choisis le premier kick franc de l'intro (ou du passage où tu veux entrer).
- Zoome sur la forme d'onde et pose le cue PILE sur l'attaque du kick — pas « à peu près ». Un cue posé 50 ms trop tôt, c'est un flam garanti à chaque départ.
- Vérifie au casque : appuie sur CUE par à-coups — tu dois entendre le kick claquer instantanément, sans « silence-puis-kick ».

## Le départ en rythme

1. Le morceau A joue en salle. Compte ses temps : « 1, 2, 3, 4 ».
2. Vise un **début de phrase** de A (leçon de lecture du cours Bases).
3. Sur le « 4 » de la mesure précédente, prépare ton doigt.
4. Appuie sur PLAY de B PILE sur le « 1 ».

L'erreur classique est d'appuyer en réaction (« je l'entends… j'appuie ») : tu seras toujours en retard d'une fraction de seconde. Le bon geste est une anticipation : tu appuies EN MÊME TEMPS que le temps fort, comme un musicien qui entre sur le temps, pas après l'avoir entendu.

## Le « stutter start » (départ au cue)

Technique alternative très utilisée : maintenir CUE enfoncé fait jouer le morceau depuis le point ; le relâcher le ramène au point. En « tapotant » le CUE en rythme (sur chaque temps fort), tu peux répéter le départ jusqu'au bon moment, puis appuyer sur PLAY pendant une frappe pour le laisser filer. Idéal pour entrer exactement sur le temps.

## Exercice de la leçon

Sur un seul morceau en salle : lance le deuxième deck (le même morceau chargé en double) sur chaque début de phrase, 20 fois. Les deux exemplaires doivent se superposer parfaitement (aucun flam) — c'est le test le plus impitoyable et le plus formateur qui existe.`,
      quiz: [
        {
          question: "Où doit être posé un point cue de départ ?",
          options: [
            "Pile sur l'attaque du premier kick, vérifié en zoomant",
            "Une seconde avant le premier kick",
            "Au tout début du fichier audio",
            "Sur le drop",
          ],
          correctIndex: 0,
          explanation:
            "Un cue posé à peu près génère un flam à chaque départ : on zoome et on le pose sur l'attaque exacte.",
        },
        {
          question: "Pourquoi le départ « en réaction » est-il toujours raté ?",
          options: [
            "Le temps d'entendre puis d'appuyer, on est déjà en retard : il faut anticiper",
            "Parce que le bouton PLAY est trop petit",
            "Parce que le logiciel bloque le départ",
            "Il n'est pas raté si on appuie fort",
          ],
          correctIndex: 0,
          explanation:
            "Comme un musicien, on entre SUR le temps en l'anticipant, pas après l'avoir perçu.",
        },
        {
          question: "Qu'est-ce que le départ au cue (« stutter start ») ?",
          options: [
            "Tapoter CUE en rythme puis laisser filer avec PLAY au bon moment",
            "Démarrer le morceau à moitié vitesse",
            "Un effet d'écho automatique",
            "Lancer les deux decks en même temps",
          ],
          correctIndex: 0,
          explanation:
            "Maintenir/tapoter CUE permet de répéter le départ en rythme et d'entrer exactement sur le temps fort.",
        },
      ],
    },
    // ============================================================ 4
    {
      title: "La jog wheel : corriger un décalage ponctuel",
      duration: 15,
      content: `Les deux morceaux tournent à la même vitesse mais un petit décalage s'est glissé (départ imparfait, dérive). C'est le travail de la **jog wheel** — ou du toucher du vinyle.

## Deux zones, deux gestes

Sur la plupart des contrôleurs et lecteurs :

- **La tranche (le bord cranté)** : pousser ou freiner SANS arrêter la lecture — c'est le geste de correction, le « nudge ». Pousser vers l'avant accélère momentanément ; retenir ralentit.
- **Le plateau (dessus tactile, mode vinyle)** : stoppe la lecture et « scratche » — ce n'est PAS le geste de correction de mix (c'est celui du scratch et du calage à l'arrêt).

Sur vinyle : on pousse légèrement le disque du bout du doigt, ou on frotte la tranche du plateau pour freiner. Même logique.

## Le geste juste

- **Micro-poussées brèves** plutôt qu'une longue pression : pousse, écoute, pousse encore si besoin. Une correction = une impulsion.
- **Proportionnelle au décalage** : flam → effleurement ; galop → poussée franche puis réévaluation.
- **Toujours À L'OREILLE** : les yeux sur les formes d'onde peuvent aider à comprendre, mais l'objectif du cours est de t'en passer — l'alignement visuel ment dès que la grille est fausse.

## Le piège de la sur-correction

Le débutant pousse trop, repasse devant, re-freine trop, repasse derrière… et « pompe » sans fin. Discipline : UNE correction, puis DEUX secondes d'écoute avant de décider s'il en faut une autre. Le silence entre les gestes fait partie du geste.

## Exercice de la leçon

Même morceau sur les deux decks, calés. Décale B d'une poussée volontaire, puis réaligne-le à la jog en 3 corrections maximum. Quand c'est acquis : décale PENDANT que tu regardes ailleurs (ou qu'un ami le fait), puis réaligne sans regarder l'écran. 10 réussites d'affilée = leçon validée.`,
      quiz: [
        {
          question: "Quel geste corrige un décalage sans arrêter la lecture ?",
          options: [
            "Pousser ou freiner la tranche de la jog wheel (nudge)",
            "Appuyer sur le plateau en mode vinyle",
            "Monter le fader de tempo à fond",
            "Appuyer sur CUE",
          ],
          correctIndex: 0,
          explanation:
            "La tranche ajuste momentanément la vitesse sans stopper le morceau ; le plateau (mode vinyle) stoppe et scratche.",
        },
        {
          question: "Comment éviter de « pomper » autour du calage ?",
          options: [
            "Une correction, puis deux secondes d'écoute avant la suivante",
            "Corriger en continu sans s'arrêter",
            "Pousser toujours dans le même sens",
            "Monter le volume du casque",
          ],
          correctIndex: 0,
          explanation:
            "La sur-correction vient des gestes enchaînés sans écoute : on impose un temps d'évaluation entre deux impulsions.",
        },
        {
          question: "Pourquoi ne pas se fier aux formes d'onde alignées à l'écran ?",
          options: [
            "L'alignement visuel dépend de la grille, qui peut être fausse — l'oreille fait foi",
            "Les écrans sont interdits en club",
            "Les formes d'onde ne bougent pas",
            "C'est plus joli sans écran",
          ],
          correctIndex: 0,
          explanation:
            "Si la grille d'analyse est décalée, l'écran montre un alignement faux : l'oreille reste le juge final.",
        },
      ],
    },
    // ============================================================ 5
    {
      title: "Le pitch : égaliser les vitesses sans afficheur",
      duration: 18,
      content: `La jog corrige un décalage PONCTUEL. Mais si les deux morceaux n'ont pas la même vitesse, le décalage REVIENT sans cesse : c'est le fader de **pitch** (tempo) qui égalise les vitesses.

## Le diagnostic : la dérive

Cale les deux morceaux à la jog, puis écoute SANS toucher :

- Ils restent calés 30 secondes et plus → vitesses égales, rien à faire.
- B reprend de l'avance en quelques secondes → B est trop RAPIDE : baisse son pitch.
- B reprend du retard → B est trop LENT : monte son pitch.

**La vitesse de la dérive t'indique l'ampleur de la correction** : une dérive lente = quelques centièmes ; un galop qui revient en 2 secondes = plusieurs dixièmes.

## La méthode complète (à l'oreille)

1. Cale B à la jog (leçon 4).
2. Écoute la dérive : sens + rapidité.
3. Corrige le pitch de B dans le bon sens, d'un petit cran.
4. RE-cale à la jog (changer le pitch a créé un petit décalage).
5. Écoute à nouveau la dérive. Répète 3-4-5 jusqu'à stabilité.

C'est une boucle « cale → écoute → ajuste » qui converge en 3 ou 4 itérations avec de la pratique. Les premiers jours, elle en prendra 10 : normal.

## Pourquoi cacher les BPM pendant l'apprentissage

Si l'écran affiche 124.0 et 126.0, ton cerveau « règle l'écran » au lieu d'écouter. Pendant ce cours : masque les BPM (ruban adhésif sur l'écran, ou réduis l'affichage). Tu les réafficheras ensuite — et tu découvriras que ton oreille est devenue plus fiable que l'analyse sur certains morceaux.

## Note sur le keylock

Le keylock (master tempo) préserve la tonalité quand on change la vitesse. Au-delà de ±6 % environ, le son peut s'abîmer (artefacts). Pour l'entraînement, des écarts de ±4 % max suffisent largement.

## Exercice de la leçon

Deux morceaux proches en BPM, affichage masqué. Décale le pitch de B de quelques crans au hasard SANS regarder. Puis égalise entièrement à l'oreille avec la boucle cale → écoute → ajuste. Chronomètre-toi : l'objectif réaliste après 2 semaines de pratique est sous les 60 secondes.`,
      quiz: [
        {
          question: "Comment distingue-t-on un problème de jog d'un problème de pitch ?",
          options: [
            "Si le décalage REVIENT après un calage correct, c'est une différence de vitesse (pitch)",
            "C'est la même chose",
            "Le pitch ne sert qu'au scratch",
            "On regarde les BPM affichés",
          ],
          correctIndex: 0,
          explanation:
            "La jog corrige un décalage ponctuel ; une dérive qui revient sans cesse signale des vitesses inégales, donc un réglage de pitch.",
        },
        {
          question: "Que t'apprend la rapidité de la dérive ?",
          options: [
            "L'ampleur de la correction de pitch nécessaire",
            "Le genre musical du morceau",
            "La qualité du fichier audio",
            "Rien d'utile",
          ],
          correctIndex: 0,
          explanation:
            "Dérive lente = petite correction ; galop qui revient vite = correction plus franche. C'est le « compteur » de l'oreille.",
        },
        {
          question: "Pourquoi masquer les BPM pendant l'apprentissage ?",
          options: [
            "Pour forcer le cerveau à écouter au lieu de régler l'écran",
            "Parce que les BPM affichés sont toujours faux",
            "Pour économiser l'écran",
            "C'est une tradition sans intérêt",
          ],
          correctIndex: 0,
          explanation:
            "Avec les chiffres visibles, on aligne des nombres ; sans eux, on entraîne la perception — l'objectif du cours.",
        },
      ],
    },
    // ============================================================ 6
    {
      title: "Programme d'entraînement : 4 semaines vers l'autonomie",
      duration: 14,
      content: `Le beatmatching s'acquiert par la répétition structurée. Voici le programme — 15 minutes par jour suffisent, mais TOUS les jours.

## Semaine 1 — L'oreille

- Exercice « avance ou retard » (leçon 2) : 20 diagnostics par jour, kicks isolés.
- Même morceau en double sur les deux decks : départs sur le temps (leçon 3), 20 par jour.
- Critère de passage : 8 diagnostics corrects sur 10.

## Semaine 2 — La jog

- Décalages volontaires → réalignement en 3 corrections max (leçon 4).
- Introduis des morceaux DIFFÉRENTS (mais même BPM exact pour l'instant).
- Fin de semaine : réalignement les yeux fermés.

## Semaine 3 — Le pitch

- BPM masqués. Décalages de pitch volontaires → égalisation complète à l'oreille (leçon 5).
- Commence avec des écarts francs (±3 %), resserre vers des écarts fins (±0,5 %).
- Chronomètre chaque calage : la courbe de progression est ta motivation.

## Semaine 4 — Conditions réelles

- Morceaux réellement différents, BPM d'origine différents, affichage masqué.
- Calage complet : départ sur le temps + jog + pitch, puis transition entière au fondu.
- Test final : un ami (ou le hasard d'une playlist) choisit 2 morceaux du même style ; tu les mixes à l'oreille, écran masqué, en moins de 90 secondes de préparation.

## Les trois règles d'or à vie

1. **L'oreille d'abord** : l'écran confirme, il ne décide pas.
2. **Une correction, une écoute** : jamais de gestes en rafale.
3. **Relancer n'est pas échouer** : un départ raté se relance au cue, proprement, sans drame.

## Et ensuite ?

Avec le calage acquis, tout s'ouvre : le cours « Enchaînements & phrasé musical » pour le timing des transitions, « Mixer propre » pour le travail d'EQ, et plus tard le scratch — qui repose exactement sur la même oreille rythmique que tu viens de construire.`,
      quiz: [
        {
          question: "Quel est le critère de passage de la semaine 1 ?",
          options: [
            "8 diagnostics « avance/retard » corrects sur 10",
            "Mixer 4 heures sans pause",
            "Connaître les BPM de 100 morceaux par cœur",
            "Acheter des platines vinyles",
          ],
          correctIndex: 0,
          explanation:
            "Avant de corriger, il faut diagnostiquer de façon fiable : 80 % de réussite valide la perception.",
        },
        {
          question: "Pourquoi chronométrer ses calages en semaine 3 ?",
          options: [
            "La courbe de progression mesurable entretient la motivation",
            "Pour battre un record du monde",
            "Parce que le pitch se dérègle avec le temps",
            "C'est inutile",
          ],
          correctIndex: 0,
          explanation:
            "Un temps de calage qui baisse de semaine en semaine rend la progression visible et concrète.",
        },
        {
          question: "Que faire après un départ complètement raté en condition réelle ?",
          options: [
            "Relancer calmement le morceau depuis son point cue",
            "Laisser la bouillie se résoudre toute seule",
            "Éteindre le deck fautif",
            "Monter le volume pour masquer",
          ],
          correctIndex: 0,
          explanation:
            "Relancer au cue est un geste professionnel : propre, rapide, assumé. Corriger une bouillie prend plus de temps.",
        },
      ],
    },
  ],
};

export default courseData;
