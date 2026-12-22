// QCM du cours « Enchaînements & phrasé musical » (DEC-025) — 3 questions
// par leçon, indexées par position de leçon. correctIndex = bonne réponse.
const quizzes = [
  // Leçon 1 — Compter la musique
  [
    {
      question: "Combien de temps compte une mesure dans la musique club ?",
      options: ["2", "4", "8", "16"],
      correctIndex: 1,
      explanation: "La mesure club standard fait 4 temps — le « four on the floor ».",
    },
    {
      question: "La « phrase reine » de la musique club dure :",
      options: ["2 mesures (8 temps)", "4 mesures (16 temps)", "8 mesures (32 temps)", "12 mesures (48 temps)"],
      correctIndex: 2,
      explanation: "Les grands événements (drops, breaks) tombent presque toujours toutes les 8 mesures, soit 32 temps.",
    },
    {
      question: "Comment compte-t-on efficacement les phrases ?",
      options: [
        "1, 2, 3… jusqu'à 32",
        "1-2-3-4, 2-2-3-4… jusqu'à 8-2-3-4",
        "On ne compte pas, on regarde la waveform",
        "En comptant uniquement les kicks",
      ],
      correctIndex: 1,
      explanation: "On compte les mesures (1 à 8), chaque mesure portant ses 4 temps : le réflexe du phrasé.",
    },
  ],
  // Leçon 2 — Anatomie d'un morceau
  [
    {
      question: "À quoi sert principalement l'intro d'un morceau club ?",
      options: [
        "À présenter le refrain",
        "À permettre la superposition avec le morceau précédent",
        "À mettre le vocal en avant",
        "À rien de particulier",
      ],
      correctIndex: 1,
      explanation: "L'intro, souvent percussive et neutre, est conçue pour être mixée sur le morceau sortant.",
    },
    {
      question: "Que se passe-t-il pendant un break (breakdown) ?",
      options: [
        "Le kick s'arrête ou s'allège, place aux mélodies",
        "Le morceau atteint son pic d'énergie",
        "Le BPM double",
        "Le morceau se termine",
      ],
      correctIndex: 0,
      explanation: "Le break est la respiration mélodique du morceau — et une grande fenêtre de mix.",
    },
    {
      question: "Quel enchaînement de régions est le plus courant ?",
      options: [
        "DROP → INTRO → BREAK",
        "BREAK → OUTRO → DROP",
        "INTRO → BUILD → DROP → BREAK → BUILD → DROP → OUTRO",
        "OUTRO → BREAK → INTRO",
      ],
      correctIndex: 2,
      explanation: "C'est la carte mentale du DJ : intro, montée, drop, break, remontée, second drop, outro.",
    },
  ],
  // Leçon 3 — La règle d'or
  [
    {
      question: "La règle d'or du phrasé consiste à :",
      options: [
        "Caler les BPM parfaitement",
        "Aligner les débuts de phrases des deux morceaux",
        "Toujours mixer pendant 32 mesures",
        "Couper les basses du morceau entrant",
      ],
      correctIndex: 1,
      explanation: "Le « 1 » d'une phrase de B doit tomber sur le « 1 » d'une phrase de A — tout le reste en découle.",
    },
    {
      question: "Si la règle d'or n'est pas respectée mais que le tempo est parfaitement calé :",
      options: [
        "Personne ne remarquera rien",
        "Les événements des deux morceaux tomberont décalés et le mix sonnera « à côté »",
        "Le mix sera meilleur",
        "Les basses satureront",
      ],
      correctIndex: 1,
      explanation: "Le public ressent un drop qui tombe au milieu d'une phrase, même sans savoir l'expliquer.",
    },
    {
      question: "L'intro de B dure 32 mesures. Qu'est-ce que cela vous donne ?",
      options: [
        "32 mesures de fenêtre pour faire la transition avant que B « parle »",
        "L'obligation de mixer en 8 mesures",
        "Le BPM exact de B",
        "La tonalité de B",
      ],
      correctIndex: 0,
      explanation: "La longueur de l'intro de B définit le contrat de votre transition.",
    },
  ],
  // Leçon 4 — Mixer dans les breaks
  [
    {
      question: "Pourquoi le break est-il une fenêtre de mix idéale ?",
      options: [
        "Parce que le volume y est plus fort",
        "Parce que le kick s'efface : pas de conflit de basses à l'entrée de B",
        "Parce que le public ne danse plus",
        "Parce que les BPM y changent",
      ],
      correctIndex: 1,
      explanation: "Le kick de A disparu, les percussions de B peuvent remplir l'espace sans bouillie de basses.",
    },
    {
      question: "L'échange des basses se fait :",
      options: [
        "Progressivement sur 16 mesures",
        "En un geste franc sur un temps fort — jamais deux basses ensemble",
        "En même temps que les aigus",
        "Avant de lancer B",
      ],
      correctIndex: 1,
      explanation: "Couper les basses de A / ouvrir celles de B : un demi-seconde, sur un temps fort.",
    },
    {
      question: "Quel est le grand avantage de mixer break de A → intro de B ?",
      options: [
        "C'est plus rapide",
        "Le drop qui relance l'énergie est celui de B : le set ne retombe jamais",
        "On n'a pas besoin de compter",
        "Les tonalités n'ont plus d'importance",
      ],
      correctIndex: 1,
      explanation: "La relance d'énergie attendue après le break est fournie par le morceau suivant — transition invisible.",
    },
  ],
  // Leçon 5 — Mixer sur les drops
  [
    {
      question: "Le secret d'un cut réussi, c'est :",
      options: [
        "La vitesse du geste",
        "Le volume",
        "Couper en fin de phrase, sur un temps fort",
        "Utiliser un maximum d'effets",
      ],
      correctIndex: 2,
      explanation: "Au milieu d'une phrase, un cut sonne comme une erreur ; en fin de phrase, comme une intention.",
    },
    {
      question: "Dans le « swap de build-up », le public entend :",
      options: [
        "Deux drops en même temps",
        "La montée de A… résolue par le drop de B",
        "Un silence de 4 mesures",
        "Le break de B",
      ],
      correctIndex: 1,
      explanation: "On utilise la rampe de tension de A pour faire atterrir le drop de B — changement de morceau invisible.",
    },
    {
      question: "Pour un double drop, il faut :",
      options: [
        "Deux morceaux quelconques au même BPM",
        "Compatibilité harmonique, drops complémentaires, alignement à la mesure près et UNE basse dominante",
        "Monter tous les volumes à fond",
        "Désactiver les EQ",
      ],
      correctIndex: 1,
      explanation: "Le double drop se prépare : harmonie, complémentarité des drops, comptage précis et gestion des basses.",
    },
  ],
  // Leçon 6 — Les build-ups
  [
    {
      question: "Deux build-ups simultanés, c'est :",
      options: [
        "L'idéal pour doubler l'énergie",
        "À éviter : le spectre sature, une seule montée à la fois",
        "Obligatoire en EDM",
        "Sans effet notable",
      ],
      correctIndex: 1,
      explanation: "Deux montées (snares + white noise des deux côtés) stressent l'oreille — on en étouffe une.",
    },
    {
      question: "La « tension croisée », c'est :",
      options: [
        "Utiliser la montée de A pour résoudre sur le drop de B",
        "Monter les deux volumes en même temps",
        "Croiser les bras pendant le build",
        "Jouer deux breaks superposés",
      ],
      correctIndex: 0,
      explanation: "La tension créée par A est payée par B : le public suit l'énergie, pas les morceaux.",
    },
    {
      question: "Pour fabriquer une montée artificielle sur A, on peut :",
      options: [
        "Baisser le volume",
        "Monter un high-pass + resserrer une boucle (4 → 2 → 1 → 1/2 mesure)",
        "Passer en 3/4",
        "Doubler le BPM",
      ],
      correctIndex: 1,
      explanation: "Filtre montant et boucle resserrée créent l'urgence — à résoudre impérativement sur un temps fort.",
    },
  ],
  // Leçon 7 — Boucles, FX et sorties de secours
  [
    {
      question: "L'outro de A est trop courte pour l'intro de B. Le bon réflexe :",
      options: [
        "Accélérer B",
        "Boucler 4 ou 8 mesures de la fin de A",
        "Couper brutalement",
        "Baisser tous les EQ",
      ],
      correctIndex: 1,
      explanation: "Une boucle posée sur une longueur de phrase fabrique une outro infinie.",
    },
    {
      question: "L'« echo out » consiste à :",
      options: [
        "Monter les aigus de A",
        "Envoyer l'écho et couper le volume de A : la queue d'écho remplit l'espace",
        "Répéter le drop de A",
        "Doubler le kick",
      ],
      correctIndex: 1,
      explanation: "La sortie propre universelle : fonctionne entre styles et même entre BPM différents.",
    },
    {
      question: "Un morceau est lancé au mauvais moment devant le public. Que faites-vous ?",
      options: [
        "On arrête la musique et on s'excuse",
        "On laisse faire en espérant que ça passe",
        "Echo out de l'intrus, ou boucle sur le morceau sain, ou cut assumé en fin de phrase",
        "On change de casque",
      ],
      correctIndex: 2,
      explanation: "Trois sorties de secours à connaître par cœur — une erreur gérée avec un effet devient… un effet.",
    },
  ],
  // Leçon 8 — Erreurs et entraînement
  [
    {
      question: "Quelle est l'erreur n°1 des DJs débutants sur les enchaînements ?",
      options: [
        "Trop d'effets",
        "Mixer hors phrase — transition propre mais lancée au mauvais moment",
        "Jouer trop fort",
        "Mal ranger sa bibliothèque",
      ],
      correctIndex: 1,
      explanation: "C'est tout l'objet du cours : le comptage systématique corrige l'erreur la plus répandue.",
    },
    {
      question: "« Deux basses en même temps » provoque :",
      options: [
        "Un son plus puissant et propre",
        "Une bouillie sourde dans le bas du spectre",
        "Un effet stéréo",
        "Rien du tout",
      ],
      correctIndex: 1,
      explanation: "Le bas du spectre se brouille — d'où l'échange de basses en un geste.",
    },
    {
      question: "Dans le plan d'entraînement, pourquoi mixer régulièrement écran caché ?",
      options: [
        "Pour économiser l'écran",
        "Parce que la waveform aide mais que l'oreille doit décider",
        "Pour aller plus vite",
        "C'est une superstition de DJ",
      ],
      correctIndex: 1,
      explanation: "L'objectif du phrasé est de L'ENTENDRE — l'écran ne doit être qu'une confirmation.",
    },
  ],
];

export default quizzes;
