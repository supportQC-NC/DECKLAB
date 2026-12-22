// backend/data/coursBasesDjing.js — cours débutant « Les bases du DJing » :
// du vocabulaire au premier enchaînement complet. Contenu original DeckLab
// (DEC-036), publié en ligne et modifiable ensuite dans l'admin.

const courseData = {
  title: "Les bases du DJing : ton premier mix de A à Z",
  slug: "bases-du-djing-premier-mix",
  description:
    "Le point de départ absolu : le rôle du DJ, le vocabulaire, la chaîne du son, la lecture d'un morceau, la pré-écoute au casque et ton tout premier enchaînement propre — quel que soit ton matériel (contrôleur, platines CD ou vinyles).",
  level: "beginner",
  language: "fr",
  status: "published",
  lessons: [
    // ============================================================ 1
    {
      title: "Le métier de DJ : bien plus qu'enchaîner des morceaux",
      duration: 12,
      content: `Commençons par casser un mythe : un DJ n'est pas un « passeur de disques ». Son travail tient en trois missions, dans cet ordre d'importance.

## 1. Sélectionner

80 % du métier se joue AVANT la soirée : chercher des morceaux, les organiser, connaître sa bibliothèque par cœur. Le meilleur technicien du monde ne sauvera pas une mauvaise sélection ; une excellente sélection pardonne une technique moyenne.

## 2. Lire le public

Le DJ observe en permanence : la piste se remplit-elle ou se vide-t-elle ? Les gens dansent-ils ou regardent-ils leur téléphone ? Mixer, c'est un dialogue — le public « répond » à chaque morceau, et tu ajustes.

## 3. Enchaîner

La technique (ce que tu vas apprendre ici) sert une seule chose : que la musique ne s'arrête JAMAIS et que les transitions servent l'énergie de la soirée, sans la casser.

## Le vocabulaire de survie

- **BPM** : battements par minute — la vitesse du morceau.
- **Deck** : lecteur (platine) qui joue un morceau. Il en faut au moins deux.
- **Mixer / table de mixage** : l'appareil qui dose ce que le public entend.
- **Cue** : point de repère posé dans un morceau (son départ, souvent).
- **Transition** : le passage d'un morceau à l'autre.
- **Set** : l'ensemble de ta prestation (30 min, 1 h, 4 h…).
- **Warm-up** : le début de soirée, quand on « chauffe » la salle.

## Exercice de la leçon

Écoute un set d'un DJ que tu aimes (en ligne) et note : combien de morceaux en 30 minutes ? À quel moment les transitions sont-elles audibles ? Lesquelles n'as-tu PAS remarquées ? Les meilleures sont souvent celles-là.`,
      quiz: [
        {
          question: "Quelle est la mission la plus importante d'un DJ ?",
          options: [
            "La sélection musicale et la lecture du public",
            "Avoir le matériel le plus cher",
            "Scratcher sur tous les morceaux",
            "Mixer le plus vite possible",
          ],
          correctIndex: 0,
          explanation:
            "La technique sert la sélection et la lecture du public — pas l'inverse. Une bonne sélection pardonne une technique moyenne.",
        },
        {
          question: "Que désigne le « BPM » ?",
          options: [
            "La vitesse du morceau en battements par minute",
            "Le volume de la basse",
            "Le nombre de morceaux d'un set",
            "La marque d'une platine",
          ],
          correctIndex: 0,
          explanation: "BPM = beats per minute, la vitesse à laquelle « tape » le morceau.",
        },
        {
          question: "Qu'est-ce qu'un « cue » ?",
          options: [
            "Un point de repère posé dans un morceau",
            "Un type de casque",
            "Une erreur de mix",
            "Le dernier morceau d'un set",
          ],
          correctIndex: 0,
          explanation:
            "Le point cue marque un endroit précis du morceau (souvent son départ utile) pour y revenir instantanément.",
        },
      ],
    },
    // ============================================================ 2
    {
      title: "La chaîne du son : comprendre ton matériel",
      duration: 15,
      content: `Contrôleur, platines CD, vinyles, logiciel seul… peu importe : la logique est TOUJOURS la même. C'est ce qui rend les techniques de mix universelles.

## Le schéma universel

**Source → Table de mixage → Sortie.**

- **Les sources** : deux lecteurs minimum (decks A et B). Sur un contrôleur, ce sont les deux moitiés gauche/droite ; le logiciel (rekordbox, Serato, Traktor, VirtualDJ…) lit les fichiers.
- **La table de mixage** : chaque source entre dans une « voie » avec son gain (TRIM), son égaliseur (graves/médiums/aigus) et son fader de volume. Le crossfader répartit gauche/droite.
- **La sortie MASTER** : vers les enceintes. Et une sortie à part : le **casque** (pré-écoute).

## Les deux écoutes

C'est LE concept que les débutants mettent du temps à intégrer : il y a deux circuits d'écoute indépendants.

1. **Le master** : ce que le public entend.
2. **Le casque (CUE)** : ce que TOI tu entends — typiquement le prochain morceau, pendant que le public écoute l'actuel.

Sans cette séparation, impossible de préparer une transition en silence. Tout le DJing repose dessus.

## Réglages de départ sains

- Gains (TRIM) à midi, EQ à midi, faders de voie en bas.
- Volume master modéré — on monte en dernier, progressivement.
- Volume casque modéré : tes oreilles sont ton outil de travail. Protège-les.

## Exercice de la leçon

Sur ton matériel (ou un logiciel gratuit en mode démo) : charge un morceau sur chaque deck, joue le deck A sur les enceintes et écoute le deck B au casque SANS que le public (tes enceintes) ne l'entende. Quand tu y arrives sans réfléchir, tu as compris la chaîne du son.`,
      quiz: [
        {
          question: "Quel est le trajet universel du son en DJing ?",
          options: [
            "Source → table de mixage → sortie",
            "Casque → enceintes → ordinateur",
            "Sortie → source → table",
            "Ça dépend complètement du matériel",
          ],
          correctIndex: 0,
          explanation:
            "Quel que soit le matériel, les sources entrent dans une table de mixage qui alimente la sortie. C'est pour ça que les techniques sont universelles.",
        },
        {
          question: "À quoi sert la pré-écoute casque (CUE) ?",
          options: [
            "Écouter le prochain morceau sans que le public l'entende",
            "Mettre le son plus fort",
            "Enregistrer le set",
            "Remplacer les enceintes en soirée",
          ],
          correctIndex: 0,
          explanation:
            "Le circuit casque est indépendant du master : c'est lui qui permet de préparer la transition en silence.",
        },
        {
          question: "Dans quelle position démarre-t-on les réglages ?",
          options: [
            "Gains et EQ à midi, faders de voie en bas, master modéré",
            "Tout à fond pour avoir de la marge",
            "Tout à zéro, y compris les EQ",
            "Peu importe, on règle en jouant",
          ],
          correctIndex: 0,
          explanation:
            "Gains/EQ à midi = position neutre ; faders en bas et master modéré évitent les accidents sonores.",
        },
      ],
    },
    // ============================================================ 3
    {
      title: "Lire un morceau : BPM, temps forts et phrases",
      duration: 18,
      content: `Avant de mixer deux morceaux, il faut savoir « lire » UN morceau. Bonne nouvelle : la musique électronique et urbaine est très structurée.

## Le temps et la mesure

La quasi-totalité des morceaux que tu mixeras sont en 4/4 : les temps se groupent par 4. Compte à voix haute sur un morceau : « 1, 2, 3, 4 — 1, 2, 3, 4 ». Le « 1 » est le **temps fort** — c'est souvent là que tape le kick le plus marqué et que « quelque chose change ».

## Les phrases : la musique par blocs

Les mesures se groupent : 4 mesures = 16 temps, et surtout **8 mesures = 32 temps = une phrase**. Les morceaux de club évoluent par phrases : une nappe entre, une percussion sort, le break arrive… presque toujours en début de phrase.

**Règle d'or du débutant : on démarre le nouveau morceau au début d'une phrase de l'ancien.** C'est ce qui donne cette impression que « tout tombe juste ».

## La structure type

Intro (souvent rythmique, faite pour mixer) → couplets/montées → **drop ou refrain** (le moment fort) → break (la pause) → dernier drop → outro (faite pour mixer aussi). Les intros et outros existent POUR toi, le DJ : c'est là qu'on enchaîne le plus facilement.

## Le BPM en pratique

Ton logiciel analyse le BPM automatiquement — vérifie-le à l'oreille, il se trompe parfois (moitié ou double, morceaux ternaires…). Repères utiles : hip-hop 85-100, afro/dancehall 100-110, house 120-126, techno 128-135, drum'n'bass 170-175.

*Astuce DeckLab : les outils Tap BPM et Détection de BPM (section Outils) te permettent de vérifier un tempo en quelques secondes.*

## Exercice de la leçon

Sur 3 morceaux que tu adores : compte les temps à voix haute, trouve le temps fort, puis compte les phrases de 32 temps en levant un doigt à chaque début de phrase. Note à quel « doigt » arrive le drop. Tu viens d'apprendre à lire la musique comme un DJ.`,
      quiz: [
        {
          question: "Qu'est-ce qu'une « phrase » musicale en musique de club ?",
          options: [
            "Un bloc de 8 mesures, soit 32 temps",
            "Les paroles du refrain",
            "Un effet de la table de mixage",
            "Une mesure de 4 temps",
          ],
          correctIndex: 0,
          explanation:
            "8 mesures de 4 temps = 32 temps : c'est le bloc de construction des morceaux, et les changements tombent en début de phrase.",
        },
        {
          question: "Où démarre-t-on idéalement le nouveau morceau ?",
          options: [
            "Au début d'une phrase du morceau en cours",
            "N'importe où, au feeling",
            "Pile sur le drop du morceau en cours",
            "Pendant les paroles",
          ],
          correctIndex: 0,
          explanation:
            "Caler le départ sur un début de phrase aligne les structures des deux morceaux : tout « tombe juste ».",
        },
        {
          question: "Pourquoi les intros et outros existent-elles ?",
          options: [
            "Elles sont conçues pour faciliter les enchaînements des DJs",
            "Pour rallonger le morceau à la radio",
            "Ce sont des erreurs de production",
            "Pour montrer le logo de l'artiste",
          ],
          correctIndex: 0,
          explanation:
            "Les versions « extended » ou « club » ont des intros/outros rythmiques dédiées au mix.",
        },
      ],
    },
    // ============================================================ 4
    {
      title: "La pré-écoute au casque : le geste fondamental",
      duration: 15,
      content: `S'il ne fallait maîtriser qu'UN geste technique, ce serait celui-ci. La pré-écoute, c'est préparer le morceau suivant dans ton casque pendant que le public écoute l'actuel.

## Le rituel complet

1. **Choisis** le prochain morceau (compatible en vitesse et en énergie).
2. **Charge-le** sur le deck libre.
3. **Active le CUE casque** de ce deck (et seulement lui).
4. **Pose ton point de départ** : en général le premier temps fort de l'intro. Pose un point cue dessus.
5. **Règle le tempo** pour qu'il corresponde au morceau en cours (avec SYNC pour l'instant — le calage à l'oreille a son propre cours).
6. **Vérifie le volume** : au casque, le prochain morceau doit sembler aussi fort que l'actuel (on affinera avec le gain).
7. Attends le bon moment… et lance.

## L'écoute « une oreille dedans, une dehors »

En soirée, beaucoup de DJs gardent une oreille dans le casque (le prochain morceau) et une oreille sur la salle (le morceau en cours). La molette CUE/MASTER du casque permet aussi de mélanger les deux. Essaie les deux approches : l'important est d'entendre LES DEUX musiques pendant la préparation.

## Les pièges du débutant

- **Oublier de désactiver le CUE** du deck qui joue en salle : tu pré-écoutes… le morceau que tout le monde entend déjà. Classique.
- **Pré-écouter trop fort** : fatigue auditive, et à la fin tu n'entends plus rien. Molette casque à un niveau confortable.
- **Choisir le morceau au dernier moment** : commence ta pré-écoute dès la PREMIÈRE minute du morceau en cours. Le temps file très vite derrière les platines.

## Exercice de la leçon

Enchaîne 10 pré-écoutes d'affilée sans jouer en salle : charge, cue, cale le tempo, vérifie le volume, décharge, recommence. Objectif : moins de 45 secondes par préparation, sans stress.`,
      quiz: [
        {
          question: "Quand faut-il commencer à préparer le morceau suivant ?",
          options: [
            "Dès la première minute du morceau en cours",
            "Pendant l'outro du morceau en cours",
            "Quand la musique s'arrête",
            "Uniquement quand le public le demande",
          ],
          correctIndex: 0,
          explanation:
            "Un morceau de club dure 3 à 6 minutes : préparer tôt laisse le temps de choisir, caler et vérifier sans stress.",
        },
        {
          question: "Quelle erreur classique rend la pré-écoute inutile ?",
          options: [
            "Laisser le CUE casque actif sur le deck qui joue déjà en salle",
            "Poser un point cue sur le temps fort",
            "Vérifier le volume du prochain morceau",
            "Caler le tempo avant de lancer",
          ],
          correctIndex: 0,
          explanation:
            "Si le CUE du deck en cours est actif, tu écoutes au casque ce que la salle entend déjà — impossible de préparer le suivant.",
        },
        {
          question: "Où pose-t-on généralement le point de départ (cue) ?",
          options: [
            "Sur le premier temps fort de l'intro",
            "Au milieu du drop",
            "À la toute fin du morceau",
            "N'importe où, ça n'a pas d'importance",
          ],
          correctIndex: 0,
          explanation:
            "Démarrer sur un temps fort d'intro permet d'aligner les phrases des deux morceaux dès le départ.",
        },
      ],
    },
    // ============================================================ 5
    {
      title: "Ton premier enchaînement : le fondu enchaîné propre",
      duration: 20,
      content: `Tout est en place : il est temps de faire ta première VRAIE transition. On commence par la plus universelle : le fondu enchaîné (blend), utilisé du bar au stade.

## Préparation

- Deux morceaux du même style, BPM proches (±3), énergie comparable.
- Morceau A en cours de lecture « en salle ». Morceau B pré-écouté, calé en tempo (SYNC accepté à ce stade), point cue posé sur un temps fort d'intro.
- Fader du deck B **baissé**, EQ à midi, gain réglé pour que B sonne aussi fort que A au casque.

## L'enchaînement pas à pas

1. **Repère la fin de A** : la plupart des logiciels affichent le temps restant. À environ 1 minute de la fin (ou à l'outro), tiens-toi prêt.
2. **Lance B sur un début de phrase de A** (ton comptage de la leçon 3 sert maintenant). B joue, mais son fader est baissé : le public ne l'entend pas encore.
3. **Monte progressivement le fader de B** sur 8 à 16 temps, pendant que A continue.
4. **Pendant que les deux jouent ensemble** : si le son devient brouillon, baisse légèrement les graves de A (on apprendra le bass swap en détail dans le cours « Mixer propre »).
5. **Baisse progressivement le fader de A** sur les 8-16 temps suivants, jusqu'à zéro.
6. B joue seul : transition réussie. Décharge A, et prépare le suivant.

## Les 3 critères d'une transition réussie

1. **Le volume ne saute pas** (ni trou, ni explosion).
2. **Le rythme ne bafouille pas** (les deux kicks ne « galopent » pas).
3. **Personne ne quitte la piste** — le vrai juge, c'est le public.

## Exercice de la leçon

Choisis DEUX morceaux précis (toujours les mêmes) et enchaîne-les A→B puis B→A, dix fois de suite. La répétition sur un couple connu progresse dix fois plus vite que de changer de morceaux à chaque essai. Enregistre-toi et réécoute : ton oreille entendra ce que tes mains ont raté.`,
      quiz: [
        {
          question: "Sur quoi lance-t-on le morceau B ?",
          options: [
            "Sur un début de phrase du morceau A",
            "N'importe quand, le SYNC s'occupe de tout",
            "Pendant le drop de A, toujours",
            "Après l'arrêt complet de A",
          ],
          correctIndex: 0,
          explanation:
            "Le SYNC aligne les tempos, pas les structures : c'est TOI qui lances B au bon endroit de A.",
        },
        {
          question: "Quels sont les 3 critères d'une transition réussie ?",
          options: [
            "Volume stable, rythme propre, piste qui reste pleine",
            "Vitesse, effets spectaculaires, scratch",
            "Durée la plus longue possible",
            "Utiliser au moins 4 decks",
          ],
          correctIndex: 0,
          explanation:
            "Pas de saut de volume, pas de kicks qui galopent, et un public qui continue de danser : tout le reste est du style.",
        },
        {
          question: "Quel est le meilleur moyen de progresser sur les enchaînements ?",
          options: [
            "Répéter la même transition sur le même couple de morceaux, et s'enregistrer",
            "Changer de morceaux à chaque essai",
            "Mixer uniquement en soirée devant du public",
            "Regarder des vidéos sans pratiquer",
          ],
          correctIndex: 0,
          explanation:
            "La répétition sur un couple connu isole la technique ; l'enregistrement révèle les défauts que l'on ne perçoit pas en jouant.",
        },
      ],
    },
    // ============================================================ 6
    {
      title: "Les 7 erreurs du débutant (et comment les éviter)",
      duration: 14,
      content: `Tous les DJs sont passés par là. Autant les connaître AVANT de les faire devant du public.

## 1. Mixer trop fort

L'erreur n°1, de très loin. Trop fort = oreilles qui fatiguent = mix de pire en pire au fil de la soirée, et saturation qui abîme le son ET le matériel. Les vumètres doivent rester dans le vert/jaune — jamais collés au rouge.

## 2. Jouer ses bombes trop tôt

Tu as 10 morceaux « boum » ? Si tu les joues tous dans la première heure, il ne te reste rien. L'énergie d'une soirée se construit par paliers (le cours « Mixer en soirée » y est entièrement consacré).

## 3. Ignorer le gain (TRIM)

Chaque morceau a un volume d'origine différent. Si tu ne compenses pas au gain, chaque transition saute en volume. Réflexe : vérifier le niveau du morceau pré-écouté AVANT de le lancer.

## 4. Rester le nez dans l'écran

Les formes d'onde hypnotisent. Mais le métier, c'est la salle : lève la tête, regarde la piste. Règle simple : après chaque transition, 10 secondes d'observation du public.

## 5. Parler toutes les transitions au micro

Sauf animation spécifique (mariage, radio), laisse la musique parler. Un micro, ça s'utilise rarement et bien.

## 6. Négliger la préparation

Arriver avec une clé USB en vrac (ou une bibliothèque non analysée), c'est mixer avec un boulet au pied. Playlists par ambiance, morceaux analysés, points cue posés : 1 h de préparation économise 10 sueurs froides.

## 7. Comparer son épisode 1 à l'épisode 100 des autres

Les DJs que tu admires ont des années de pratique. Compare-toi à TOI, le mois dernier. C'est le seul benchmark honnête — et le suivi de progression de cette Academy est là pour ça.

## Exercice de la leçon

Enregistre un mini-set de 15 minutes (3-4 morceaux). Réécoute-le en notant chaque erreur de cette liste que tu entends. Garde cette note : tu referas l'exercice dans un mois, et la différence te motivera plus que n'importe quel tutoriel.`,
      quiz: [
        {
          question: "Quelle est l'erreur n°1 du DJ débutant ?",
          options: [
            "Mixer trop fort, vumètres dans le rouge",
            "Mixer trop lentement",
            "Utiliser le SYNC",
            "Préparer ses playlists",
          ],
          correctIndex: 0,
          explanation:
            "Trop fort = fatigue auditive + saturation : le mix se dégrade toute la soirée. Les vumètres restent dans le vert/jaune.",
        },
        {
          question: "Pourquoi ne pas jouer tous ses « gros » morceaux en début de set ?",
          options: [
            "L'énergie d'une soirée se construit par paliers, il faut garder des munitions",
            "Parce qu'ils sont trop longs",
            "Parce que le public n'aime pas danser tôt",
            "Pour économiser la batterie du contrôleur",
          ],
          correctIndex: 0,
          explanation:
            "Si tout est joué trop tôt, impossible de faire monter la soirée ensuite : on dose ses temps forts.",
        },
        {
          question: "Quel réflexe adopter après chaque transition ?",
          options: [
            "Lever la tête et observer la piste une dizaine de secondes",
            "Vérifier ses réseaux sociaux",
            "Baisser le volume master",
            "Changer immédiatement de morceau",
          ],
          correctIndex: 0,
          explanation:
            "Le public est ton tableau de bord : son énergie te dit si ta sélection fonctionne.",
        },
      ],
    },
    // ============================================================ 7
    {
      title: "Ton plan d'entraînement : 30 jours pour ton premier set",
      duration: 16,
      content: `La théorie est posée. Voici un programme concret de 4 semaines, à raison de 20 à 40 minutes par jour. La régularité bat l'intensité : 30 minutes par jour valent mieux que 4 heures le dimanche.

## Semaine 1 — Lire et préparer

- Jours 1-2 : compter temps et phrases sur 10 morceaux de ta bibliothèque (leçon 3).
- Jours 3-4 : analyser ta bibliothèque dans ton logiciel, créer 3 playlists (chill / médium / énergique), poser les points cue d'intro sur 20 morceaux.
- Jours 5-7 : rituel de pré-écoute (leçon 4) en boucle — objectif 45 secondes par préparation.

## Semaine 2 — Le fondu enchaîné

- Choisis 2 couples de morceaux. Chaque jour : 20 minutes de blends sur ces couples uniquement.
- Fin de semaine : enregistre 15 minutes et réécoute en notant les sauts de volume et les rythmes qui bafouillent.

## Semaine 3 — Élargir

- Nouveaux couples chaque jour, toujours même style et BPM proches.
- Introduis une variante : transition plus courte (8 temps) et plus longue (32 temps).
- Commence à baisser les graves du morceau sortant pendant le chevauchement — tu prépareras le terrain du cours « Mixer propre ».

## Semaine 4 — Ton premier set

- Construis une playlist de 10 morceaux avec une intention : démarrage doux, montée, 2 moments forts, fin.
- Mixe-la en entier, en une prise, 3 fois dans la semaine.
- Le dernier jour : enregistre LA prise, écoute-la en entier, note 3 réussites et 3 points à travailler.

## Et après ?

Tu as un set enregistré et des bases saines. La suite logique dans l'Academy : « Enchaînements & phrasé musical » pour affiner le TIMING, puis « Mixer propre » pour le SON, et « Beatmatching » pour te libérer du SYNC.

*Astuce : le Générateur de routines (section Outils) te propose des exercices ciblés par niveau et par axe de travail — parfait pour varier ce programme.*`,
      quiz: [
        {
          question: "Quel rythme d'entraînement fait le plus progresser ?",
          options: [
            "20 à 40 minutes par jour, régulièrement",
            "4 heures une fois par semaine",
            "Uniquement en soirée devant du public",
            "Une grosse session par mois",
          ],
          correctIndex: 0,
          explanation:
            "La régularité construit les automatismes : mieux vaut peu et souvent que beaucoup et rarement.",
        },
        {
          question: "Que fait-on en semaine 2 du programme ?",
          options: [
            "Des fondus enchaînés répétés sur les mêmes couples de morceaux",
            "Un set de 4 heures en club",
            "Uniquement de la théorie",
            "L'achat de nouveau matériel",
          ],
          correctIndex: 0,
          explanation:
            "Répéter la même transition sur un couple connu isole le geste technique et accélère l'apprentissage.",
        },
        {
          question: "Comment conclut-on le programme de 30 jours ?",
          options: [
            "En enregistrant un set de 10 morceaux et en l'analysant honnêtement",
            "En supprimant ses enregistrements ratés",
            "En achetant une nouvelle bibliothèque musicale",
            "En passant directement au scratch",
          ],
          correctIndex: 0,
          explanation:
            "L'enregistrement analysé (3 réussites, 3 axes de travail) transforme la pratique en progression mesurable.",
        },
      ],
    },
  ],
};

export default courseData;
