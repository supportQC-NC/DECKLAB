// backend/data/coursEffets.js — cours « Effets : sublimer sans noyer » :
// filtres, echo, reverb, Beat FX… utilisés comme un pro, pas comme un jouet.
// Contenu original DeckLab (DEC-076).

const courseData = {
  title: "Effets : sublimer ton mix sans le noyer",
  slug: "effets-sublimer-sans-noyer",
  description:
    "Le filtre, l'echo, la reverb et les Beat FX peuvent transformer une transition banale en moment mémorable — ou transformer ton set en bouillie. Ce cours t'apprend QUAND utiliser chaque effet, comment le régler, et surtout quand ne rien toucher.",
  level: "intermediate",
  language: "fr",
  status: "published",
  lessons: [
    // ============================================================ 1
    {
      title: "La règle d'or : l'effet sert le morceau, jamais l'inverse",
      duration: 10,
      content: `Les effets sont la chose la plus facile à utiliser MAL derrière des platines. Ce cours commence donc par la philosophie, pas par les boutons.

## Pourquoi les débutants noient leur mix

Un effet, c'est gratifiant : on tourne un potard et le son devient spectaculaire. Le piège, c'est que la sensation derrière les platines n'est pas celle du public. Toi, tu entends « waouh » ; la piste de danse entend un morceau qu'elle aimait disparaître sous une soupe de reverb.

## Les trois questions avant CHAQUE effet

1. **Pourquoi ?** Un effet répond à un besoin précis : préparer une transition, créer une tension avant un drop, masquer un passage faible. « Parce que ça fait joli » n'est pas une réponse.
2. **Est-ce le bon moment ?** Les effets vivent aux points de bascule : fins de phrases, montées, breaks. Un echo au milieu d'un couplet n'apporte rien — il dérange.
3. **Comment je reviens ?** Avant d'engager un effet, sache comment tu le coupes. Un effet qu'on ne sait pas éteindre proprement est pire que pas d'effet du tout.

## La règle des 90/10

Sur une heure de set, les effets devraient représenter moins de 10 % du temps d'écoute. Les plus grands DJs utilisent MOINS d'effets que les débutants — mais au bon moment, avec le bon réglage. L'effet le plus puissant d'un set, c'est le contraste : il n'existe que si le reste est sobre.

## Vocabulaire de base

- **Dry/Wet** : la proportion entre le son original (dry) et le son traité (wet). C'est le potard le plus important de ta section d'effets.
- **Beat FX** : effets synchronisés sur le tempo (1/4, 1/2, 1 temps, 1 mesure…).
- **Effets d'insert vs send** : l'insert remplace le son, le send s'y ajoute. Sur la plupart des contrôleurs, le dry/wet joue ce rôle.

## Exercice de la leçon

Enregistre 10 minutes de mix SANS AUCUN effet, puis 10 minutes où tu t'autorises UN effet par transition maximum. Réécoute les deux le lendemain : dans 90 % des cas, tu préféreras des passages de la version sobre. C'est la calibration de départ.`,
      quiz: [
        {
          question: "Quelle proportion de ton set devrait comporter des effets audibles ?",
          options: [
            "Moins de 10 % du temps",
            "Environ 50 % du temps",
            "En continu, pour la signature sonore",
            "Uniquement pendant les drops",
          ],
          correctIndex: 0,
          explanation:
            "L'effet tire sa puissance du contraste : il ne fonctionne que si le reste du set est sobre.",
        },
        {
          question: "Que règle le potard Dry/Wet ?",
          options: [
            "La proportion entre son original et son traité",
            "Le volume général de la sortie",
            "La vitesse de l'effet",
            "L'égalisation des aigus",
          ],
          correctIndex: 0,
          explanation:
            "Dry = signal original, Wet = signal traité : ce potard dose le mélange des deux.",
        },
        {
          question: "Quelle question se poser AVANT d'engager un effet ?",
          options: [
            "Comment je le coupe proprement ensuite ?",
            "Est-ce que les autres DJs l'utilisent ?",
            "Est-ce que mon contrôleur clignote ?",
            "Combien d'effets puis-je cumuler ?",
          ],
          correctIndex: 0,
          explanation:
            "Un effet dont on ne maîtrise pas la sortie dégrade le mix au lieu de le servir.",
        },
      ],
    },
    // ============================================================ 2
    {
      title: "Le filtre : l'effet n°1 (et souvent le seul nécessaire)",
      duration: 14,
      content: `S'il ne fallait garder qu'un effet, ce serait lui. Le filtre est sur toutes les tables modernes (potard CFX/Color), il est musical par nature et presque impossible à rater — à condition de comprendre ce qu'il fait.

## Deux directions, deux usages

- **Passe-haut (vers la droite en général)** : coupe progressivement les graves puis les médiums. Le morceau devient fin, aérien, « lointain ». Usage roi : FAIRE SORTIR un morceau en douceur, ou créer une montée en tension avant un drop.
- **Passe-bas (vers la gauche)** : coupe les aigus puis les médiums. Le morceau devient sourd, étouffé, « sous l'eau ». Usage : plonger l'énergie avant une relance, ou faire entrer un morceau par ses graves.

## La transition au filtre, pas à pas

1. Les deux morceaux jouent, calés, EQ posées.
2. Monte progressivement le passe-haut sur le morceau sortant : ses graves disparaissent, laissant la place aux graves du morceau entrant (que tu ouvres en parallèle).
3. Quand le sortant n'est plus qu'un filet d'aigus, baisse son volume : personne ne remarque sa disparition.

C'est LA transition la plus propre qui existe entre deux morceaux harmoniquement éloignés : le filtre gomme les fréquences qui se battent.

## La résonance : à manier avec des gants

Beaucoup de filtres ont un réglage de résonance qui accentue la fréquence de coupure — le « wouinnn » caractéristique. Un peu de résonance rend le filtre expressif ; trop transforme ton mix en sirène et fatigue les oreilles. En club, reste sobre : la sono amplifie tout.

## Les erreurs classiques

- **Filtrer les deux morceaux en même temps** : plus aucune fondation, la piste se vide. Un filtre à la fois.
- **Oublier de remettre à zéro** : le morceau suivant entre filtré sans raison. Après chaque usage, potard au centre — vérifie d'un coup d'œil.
- **Le filtre-tic** : tourner le filtre en permanence par réflexe nerveux. Enregistre-toi, tu seras surpris.

## Exercice de la leçon

Fais 5 transitions UNIQUEMENT au filtre : aucun EQ, aucun autre effet. Sortant en passe-haut progressif, entrant plein. Puis inverse : sortant plein, entrant amené au passe-bas qui s'ouvre. Compare ce que chaque direction raconte.`,
      quiz: [
        {
          question: "Que fait un filtre passe-haut sur un morceau ?",
          options: [
            "Il coupe les graves — le morceau devient fin et aérien",
            "Il coupe les aigus — le morceau devient sourd",
            "Il augmente le volume des graves",
            "Il accélère le tempo",
          ],
          correctIndex: 0,
          explanation:
            "Le passe-haut ne laisse passer que le haut du spectre : idéal pour faire sortir un morceau en douceur.",
        },
        {
          question: "Pourquoi éviter de filtrer les deux morceaux en même temps ?",
          options: [
            "La piste perd toute fondation — plus de graves nulle part",
            "Cela abîme le matériel",
            "Les filtres s'annulent mutuellement",
            "C'est interdit par les contrats de club",
          ],
          correctIndex: 0,
          explanation:
            "Il faut toujours qu'un des deux morceaux porte les graves : un filtre à la fois.",
        },
        {
          question: "Que faire du potard de filtre après chaque utilisation ?",
          options: [
            "Le remettre au centre (position neutre)",
            "Le laisser où il est",
            "Le tourner à fond à droite",
            "Le désactiver depuis le menu",
          ],
          correctIndex: 0,
          explanation:
            "Un filtre oublié fait entrer le morceau suivant dénaturé — le retour au neutre est un réflexe.",
        },
      ],
    },
    // ============================================================ 3
    {
      title: "L'echo : sorties magiques et relances sans couture",
      duration: 14,
      content: `L'echo (ou delay) répète le son en s'estompant. C'est l'outil des sorties élégantes : bien utilisé, il donne l'impression que le morceau s'évapore naturellement.

## Echo vs delay : clarifions

Dans les sections Beat FX, « echo » désigne généralement un delay avec feedback qui s'éteint tout seul en répétitions décroissantes, et qui CONTINUE de sonner après que tu as coupé la source. C'est cette propriété qui fait toute la magie.

## La sortie à l'echo (echo out) — le classique absolu

1. Choisis le moment : la fin d'une phrase de 16 ou 32 temps, idéalement sur le dernier mot d'un vocal ou la dernière note d'un riff.
2. Règle l'echo sur 1/2 ou 3/4 de temps, dry/wet vers 50 %.
3. PILE sur le dernier temps : engage l'effet ET coupe le volume (ou le canal) dans le même geste.
4. Le son attrapé par l'echo se répète et s'éteint en douceur… pendant que ton morceau suivant est déjà en train de jouer, tout propre.

Résultat : zéro superposition de graves, une sortie aérienne, et l'entrée du morceau suivant mise en valeur.

## Les réglages qui changent tout

- **Temps court (1/4)** : répétitions serrées, nerveuses — bien pour le hip-hop, les cuts.
- **Temps long (3/4, 1 mesure)** : grandes vagues planantes — house, trance, fins de set.
- **Feedback** : le nombre de répétitions. Trop de feedback = l'echo s'éternise et chevauche le morceau suivant. Teste chez toi, retiens TON réglage.

## L'echo de relance

Avant un drop, attrape un fragment du vocal à l'echo, coupe tout une demi-seconde (le fameux silence), puis relance sur le temps fort : l'echo flotte dans le silence et le drop frappe deux fois plus fort. Technique signature de beaucoup de sets festival.

## L'erreur à éviter

Engager l'echo SANS couper la source : les répétitions s'empilent sur le morceau qui continue, et tout devient confus. L'echo brille quand il reste seul en l'air.

## Exercice de la leçon

Travaille la sortie à l'echo sur 10 fins de phrases : engage + coupe dans le même geste, sur le dernier temps. Le timing du geste est toute la technique — vise la précision d'un coup de caisse claire.`,
      quiz: [
        {
          question: "Quel est le geste clé de la sortie à l'echo ?",
          options: [
            "Engager l'effet ET couper la source dans le même geste, sur le dernier temps",
            "Monter progressivement le dry/wet pendant 2 minutes",
            "Engager l'echo au début de la phrase",
            "Baisser le pitch en même temps",
          ],
          correctIndex: 0,
          explanation:
            "L'echo attrape le dernier fragment et s'éteint seul — la source doit se taire pour le laisser flotter.",
        },
        {
          question: "Que contrôle le feedback d'un echo ?",
          options: [
            "Le nombre de répétitions avant extinction",
            "Le volume du morceau entrant",
            "La fréquence de coupure",
            "La tonalité des répétitions",
          ],
          correctIndex: 0,
          explanation:
            "Plus de feedback = plus de répétitions ; trop de feedback chevauche le morceau suivant.",
        },
        {
          question: "Pourquoi l'echo de relance renforce-t-il un drop ?",
          options: [
            "Le silence qui précède fait frapper le drop plus fort, pendant que l'echo flotte",
            "Il augmente le volume du drop de 6 dB",
            "Il double le tempo du morceau",
            "Il ajoute des graves au drop",
          ],
          correctIndex: 0,
          explanation:
            "Le contraste silence → temps fort est l'un des leviers d'impact les plus puissants du DJing.",
        },
      ],
    },
    // ============================================================ 4
    {
      title: "La reverb : l'espace, la tension… et le danger",
      duration: 13,
      content: `La reverb simule un espace : petite pièce, hall, cathédrale. C'est l'effet le plus atmosphérique — et statistiquement celui qui noie le plus de mixes de débutants.

## Ce que fait vraiment une reverb

Elle ajoute une traîne diffuse au son, comme si le morceau jouait dans un lieu réverbérant. Contrairement à l'echo, pas de répétitions distinctes : un halo continu. Conséquence directe : la reverb REMPLIT le spectre. Chaque milliseconde de reverb occupe l'espace que tes deux morceaux se partagent déjà.

## Les deux usages qui marchent

1. **La montée de break.** Pendant un break mélodique, monte progressivement le dry/wet de la reverb : le morceau s'élargit, gonfle, devient immense… puis COUPE la reverb net sur le drop. Le retour au son sec, précis, crée un impact physique.
2. **Le gel de sortie (reverb freeze/echo-verb).** Comme la sortie à l'echo, mais avec une grande reverb : le dernier accord reste suspendu dans l'air pendant que le morceau suivant démarre. Superbe en fin de set ou entre deux ambiances.

## Les pièges mortels

- **Reverb sur les graves** : le kick se transforme en grondement boueux. Si ta table le permet, filtre les graves de l'effet, ou n'applique la reverb que sur des éléments sans kick (breaks, vocals).
- **Reverb permanente** : « ça fait grand », donc on la laisse. Au bout de 2 minutes, plus rien n'a de relief — et le public ne sait pas pourquoi il est fatigué.
- **Reverb + echo + filtre en même temps** : chaque effet mange la définition du son. Cumule deux effets MAXIMUM, et seulement si tu sais exactement pourquoi.

## Grande ou petite ?

- Petite reverb (room) : épaissit discrètement — utilisable par touches sur un vocal.
- Grande reverb (hall) : spectaculaire mais envahissante — réserve-la aux moments suspendus : breaks, fins, transitions d'ambiance.

## Exercice de la leçon

Prends un morceau avec un break mélodique. Travaille la montée : dry/wet de 0 à ~60 % sur les 8 derniers temps du break, puis coupure NETTE sur le premier temps du drop. Dix répétitions : la coupure doit tomber à la milliseconde.`,
      quiz: [
        {
          question: "Pourquoi la reverb est-elle l'effet qui « noie » le plus les mixes ?",
          options: [
            "Son halo continu remplit tout le spectre et masque la définition",
            "Elle augmente le volume de 10 dB",
            "Elle désaccorde les morceaux",
            "Elle ralentit le tempo",
          ],
          correctIndex: 0,
          explanation:
            "Contrairement à l'echo, la reverb est un voile continu : trop longtemps, et tout perd son relief.",
        },
        {
          question: "Quel est le bon geste sur le drop après une montée de reverb ?",
          options: [
            "Couper la reverb NET pour un retour au son sec et percutant",
            "Monter la reverb encore plus fort",
            "Passer sur l'autre morceau",
            "Baisser le volume général",
          ],
          correctIndex: 0,
          explanation:
            "L'impact vient du contraste : espace immense pendant le break, précision sèche sur le drop.",
        },
        {
          question: "Pourquoi éviter la reverb sur les graves ?",
          options: [
            "Le kick devient un grondement boueux qui envahit le mix",
            "Les graves cassent l'effet",
            "La reverb n'a aucun effet sur les graves",
            "Cela consomme trop de CPU",
          ],
          correctIndex: 0,
          explanation:
            "Les basses fréquences réverbérées s'accumulent en boue sonore — on réserve la reverb au haut du spectre.",
        },
      ],
    },
    // ============================================================ 5
    {
      title: "Beat FX rythmiques : roll, flanger, phaser, trans",
      duration: 15,
      content: `Après les trois fondamentaux (filtre, echo, reverb), voici la famille des effets rythmiques — ceux qui découpent, hachent et font tourner le son. Puissants, typés… et vite caricaturaux.

## Le roll (boucle d'effet)

Le roll capture une fraction du morceau (1/4, 1/8, 1/16 de temps) et la répète tant que l'effet est engagé. Usage classique : les 4 derniers temps avant un drop, en resserrant (1/2 → 1/4 → 1/8) pour créer une accélération perçue — la « mitraillette ». Règle : le roll s'ENGAGE sur le temps et se LÂCHE sur le temps fort. Lâché au mauvais moment, il déraille toute la phrase.

## Le flanger et le phaser (les « avions »)

Deux cousins qui balayent le spectre avec un son métallique tournoyant :

- **Flanger** : balayage profond, son de réacteur d'avion. Sur 16 ou 32 temps de montée, il intensifie la tension.
- **Phaser** : plus doux, plus liquide. Supportable plus longtemps, bien sur des nappes.

Les deux se règlent sur des cycles longs (8, 16, 32 temps) : un flanger rapide devient vite une parodie des années 2000. Et surtout : UNE montée par-ci par-là. Le flanger sur chaque transition est LE cliché du DJ débutant.

## Le trans (gate rythmique)

Le trans coupe le son en rythme (comme un fader automatique) : il transforme une nappe continue en motif haché. Spectaculaire sur un break pour réinjecter du rythme sans kick. À 1/8 ou 1/16 sur un vocal tenu, il crée un effet « stutter » très actuel.

## Le pitch/vinyl brake

Le frein vinyle (le morceau « fond » comme une platine qu'on éteint) est une PONCTUATION, pas une transition : il arrête tout. Usage : changement de style assumé, dernier morceau, moment de bascule théâtrale. Une à deux fois par set MAXIMUM — c'est un point d'exclamation.

## Construire SA palette

Tu n'as pas besoin de dix effets. Les pros tournent avec 3 ou 4 gestes parfaitement maîtrisés : typiquement filtre + echo out + un roll de montée + une reverb de break. Choisis ta palette et répète-la jusqu'à l'automatisme — on reconnaît un DJ à la constance de ses gestes, pas à leur quantité.

## Exercice de la leçon

Construis UNE montée complète : 16 temps avant le drop → roll 1/2 temps, puis 1/4 sur les 8 derniers, puis 1/8 sur les 4 derniers, et lâcher PILE sur le drop. Dix fois, jusqu'à ce que le lâcher tombe parfaitement.`,
      quiz: [
        {
          question: "Comment utilise-t-on le roll pour une montée avant un drop ?",
          options: [
            "En resserrant progressivement la division (1/2 → 1/4 → 1/8) et en lâchant sur le drop",
            "En le laissant sur 1 mesure pendant tout le morceau",
            "En l'activant après le drop",
            "En l'utilisant à la place du kick",
          ],
          correctIndex: 0,
          explanation:
            "Le resserrement crée une accélération perçue ; le lâcher sur le temps fort libère la tension.",
        },
        {
          question: "Pourquoi régler flanger et phaser sur des cycles longs (16-32 temps) ?",
          options: [
            "Un balayage lent construit la tension ; rapide, il devient caricatural",
            "Les cycles courts abîment les tweeters",
            "C'est obligatoire sur les tables Pioneer",
            "Pour économiser la batterie",
          ],
          correctIndex: 0,
          explanation:
            "Le balayage lent accompagne une montée musicale ; le balayage rapide est le cliché à éviter.",
        },
        {
          question: "Quelle est la bonne fréquence d'utilisation du frein vinyle (brake) ?",
          options: [
            "Une à deux fois par set — c'est une ponctuation théâtrale",
            "À chaque transition",
            "Toutes les 4 mesures",
            "Jamais, l'effet est obsolète",
          ],
          correctIndex: 0,
          explanation:
            "Le brake arrête TOUT : utilisé rarement il marque les esprits, répété il casse la soirée.",
        },
      ],
    },
    // ============================================================ 6
    {
      title: "Combiner les effets avec les EQ : le mix à trois mains",
      duration: 14,
      content: `Un effet seul, c'est bien. Un effet COORDONNÉ avec tes EQ et tes volumes, c'est là que le mix devient professionnel. Cette leçon connecte les effets à tout ce que tu sais déjà.

## Le principe : l'effet remplace ce que l'EQ enlève

Les plus belles transitions à effets suivent un échange : quand tu retires une bande de fréquences à un morceau, l'effet peut occuper l'espace libéré — puis céder la place au morceau entrant.

**Exemple concret (sortie echo + bascule de graves) :**
1. Morceau entrant calé, il joue à plat, graves COUPÉES.
2. Sur la fin de phrase du sortant : echo out (engage + coupe le canal).
3. Dans le même temps : ouvre les graves de l'entrant.
4. L'echo du sortant flotte AU-DESSUS du nouveau morceau déjà installé — aucune bataille de fréquences, car l'un occupe le haut pendant que l'autre prend le bas.

## Filtre + reverb : la sortie « vapeur »

Passe-haut progressif sur le sortant (ses graves partent) PUIS un peu de reverb sur ce qui reste : le morceau devient un nuage d'aigus réverbérés qui s'évapore. Pendant ce temps, l'entrant a récupéré les graves. Magnifique sur les fins de morceaux mélodiques.

## L'effet sur le BON canal

Vérifie TOUJOURS l'assignation de l'effet (canal 1, 2, master…). L'erreur classique en condition réelle : l'echo assigné au master attrape les DEUX morceaux — la sortie propre devient une bouillie générale. Sur les tables à Beat FX (type DJM), le sélecteur d'assignation est ton meilleur ami ; regarde-le avant chaque engagement.

## Le gain de l'effet

Certains effets (echo avec feedback élevé, reverb résonante) peuvent SORTIR PLUS FORT que le signal d'origine. Surveille ton vumètre pendant l'effet : si les répétitions tapent dans le rouge, baisse le dry/wet ou le niveau d'effet. Un limiteur de club qui s'enclenche sur ton echo écrase tout le reste de la musique.

## Exercice de la leçon

Répète la séquence « echo out + bascule de graves » en UNE seconde : main droite engage l'effet et coupe le fader, main gauche ouvre les graves de l'entrant. C'est un enchaînement de gestes à chorégraphier — lentement d'abord, puis en vitesse réelle.`,
      quiz: [
        {
          question: "Dans la sortie « echo + bascule de graves », pourquoi n'y a-t-il pas de bataille de fréquences ?",
          options: [
            "L'echo occupe le haut du spectre pendant que l'entrant prend les graves",
            "L'echo supprime les fréquences du morceau entrant",
            "Les deux morceaux sont coupés en même temps",
            "Le limiteur du club égalise tout",
          ],
          correctIndex: 0,
          explanation:
            "L'échange des rôles spectral (haut pour l'effet, bas pour l'entrant) évite toute superposition.",
        },
        {
          question: "Quelle vérification faire avant d'engager un Beat FX sur une table type DJM ?",
          options: [
            "L'assignation du canal (1, 2, master…)",
            "La marque du casque",
            "La couleur de l'écran",
            "Le niveau de la résonance du filtre",
          ],
          correctIndex: 0,
          explanation:
            "Un effet assigné au master attrape les deux morceaux : l'assignation se vérifie avant chaque usage.",
        },
        {
          question: "Pourquoi surveiller le vumètre pendant un echo à feedback élevé ?",
          options: [
            "Les répétitions peuvent sortir plus fort que le signal d'origine",
            "Le vumètre indique le BPM",
            "L'echo baisse toujours le volume",
            "Pour compter les mesures",
          ],
          correctIndex: 0,
          explanation:
            "Un effet qui tape dans le rouge enclenche le limiteur du club et écrase tout le mix.",
        },
      ],
    },
    // ============================================================ 7
    {
      title: "Les effets selon les styles : house, techno, hip-hop, open format",
      duration: 13,
      content: `Chaque style a sa culture des effets. Utiliser un flanger de festival EDM dans un set deep house, c'est comme mettre du ketchup sur un plat gastronomique : techniquement possible, culturellement remarqué.

## House / deep house : la discrétion

La house aime les transitions longues et invisibles. Palette : filtre doux, un soupçon de reverb sur les breaks, echo out en fin de phrase. Les effets spectaculaires (roll serré, flanger) y paraissent déplacés. L'auditeur ne doit JAMAIS penser « tiens, un effet ».

## Techno : la tension hypnotique

La techno travaille la tension sur la durée : filtres à résonance modérée qui montent sur 32 ou 64 temps, delays qui s'accumulent par couches, trans-gate sur les nappes. Les effets font partie de la narration — mais toujours au service de la transe, jamais en rupture gratuite.

## Hip-hop / open format : le cut et la ponctuation

Ici, les effets sont PERCUSSIFS : echo court pour attraper la dernière rime avant un cut, brake pour les bascules théâtrales, roll serré sur une montée courte. Les transitions sont rapides (souvent 4-8 temps), donc les effets durent une seconde, pas une minute. La précision du geste prime sur la texture.

## Festival / big room : l'assumé spectaculaire

C'est le seul contexte où l'exubérance est le code : white noise qui monte, reverb gigantesque sur le break, roll mitraillette, silence, DROP. Tout est grand, tout est signalé. Mais observe les têtes d'affiche : même ici, chaque effet est exécuté au millimètre — le spectaculaire ne pardonne pas l'imprécision.

## S'adapter au lieu, pas seulement au style

Même morceau, deux contextes : dans un bar lounge, la sortie se fait au filtre doux ; en warm-up de club, un echo discret ; en peak time, le même enchaînement supporte un roll et un brake. Le VOLUME sonore du lieu change aussi la perception : plus c'est fort, plus les effets s'entendent — dose en conséquence.

## Exercice de la leçon

Prends UNE transition entre deux morceaux que tu connais bien, et exécute-la trois fois : version « deep house » (filtre seul), version « open format » (echo court + cut), version « festival » (roll + silence + relance). Même musique, trois langages.`,
      quiz: [
        {
          question: "Quelle est la règle des effets en house / deep house ?",
          options: [
            "L'auditeur ne doit jamais penser « tiens, un effet »",
            "Un flanger par transition minimum",
            "Les effets remplacent les EQ",
            "Le brake toutes les 8 mesures",
          ],
          correctIndex: 0,
          explanation:
            "La house privilégie les transitions invisibles : filtre doux, reverb légère, echo discret.",
        },
        {
          question: "Comment les effets s'utilisent-ils en hip-hop / open format ?",
          options: [
            "De façon percussive et brève : echo court, brake, roll sur des transitions rapides",
            "En nappes continues de 64 temps",
            "Jamais — le hip-hop interdit les effets",
            "Uniquement de la reverb sur le kick",
          ],
          correctIndex: 0,
          explanation:
            "Les transitions y durent 4-8 temps : l'effet est une ponctuation d'une seconde, exécutée avec précision.",
        },
        {
          question: "Pourquoi le volume du lieu influence-t-il le dosage des effets ?",
          options: [
            "Plus le niveau sonore est élevé, plus les effets s'entendent",
            "Les limiteurs suppriment les effets",
            "Le volume change le tempo perçu",
            "Il n'a aucune influence",
          ],
          correctIndex: 0,
          explanation:
            "Une reverb discrète à la maison peut devenir envahissante sur une sono de club — on dose selon le contexte.",
        },
      ],
    },
    // ============================================================ 8
    {
      title: "Routine finale : ta signature d'effets en conditions réelles",
      duration: 16,
      content: `Dernière leçon : on assemble tout en UNE routine d'effets complète, répétable en conditions réelles, et on parle de ce qui se passe quand ça rate (parce que ça ratera).

## Ta palette signature (à personnaliser)

Voici une palette de référence qui couvre 95 % des situations — adapte-la à ton style :

1. **Transition standard** : bascule d'EQ + filtre passe-haut sur le sortant. (Leçons 2 et 6)
2. **Sortie élégante** : echo out sur fin de phrase. (Leçon 3)
3. **Montée de break** : reverb progressive, coupure nette au drop. (Leçon 4)
4. **Grosse montée** : roll resserré 1/2 → 1/4 → 1/8, lâcher au drop. (Leçon 5)
5. **Ponctuation rare** : brake ou silence + relance. (Leçon 5)

Cinq gestes. Maîtrisés à l'automatisme, ils suffisent à une carrière.

## La routine d'entraînement « 3-3-3 »

Trois fois par semaine, 3 transitions travaillées, chacune répétée 3 fois :
- Une au filtre pur (sobriété).
- Une à l'echo out (précision du geste).
- Une avec montée (reverb ou roll, au choix).

En un mois, tes gestes seront chorégraphiés. Enregistre une session par semaine et réécoute : l'oreille du lendemain est ton meilleur professeur.

## Quand l'effet rate en soirée

Ça arrive à tous. Les réflexes de rattrapage :

- **L'echo s'éternise et chevauche** : baisse le dry/wet à zéro progressivement (pas de coupure brutale, elle s'entendrait), et laisse le morceau entrant s'imposer.
- **Le roll lâché à contretemps** : ne tente pas de le rattraper au roll — coupe l'effet, laisse la grille naturelle du morceau reprendre, et fais comme si c'était voulu. L'assurance EST le rattrapage.
- **La reverb a tout noyé** : coupe l'effet, graves de l'entrant pleines, et un passage sec de 30 secondes pour « nettoyer » les oreilles du public.
- **Mauvais canal assigné** : coupe l'effet immédiatement — c'est la seule erreur qui s'aggrave avec le temps.

## Le mot de la fin

Relis la leçon 1 : l'effet sert le morceau. Si un soir tu doutes, choisis la sobriété — personne n'a jamais quitté une piste de danse parce que le DJ n'utilisait pas assez d'effets. On quitte la piste quand on n'entend plus la musique.

## Exercice final

Enregistre un mini-set de 20 minutes utilisant les 5 gestes de ta palette — chacun UNE fois maximum. Réécoute et note : chaque effet était-il au service d'un moment précis ? Si oui, tu as terminé ce cours en comprenant l'essentiel.`,
      quiz: [
        {
          question: "Que faire quand un roll est lâché à contretemps en soirée ?",
          options: [
            "Couper l'effet, laisser la grille du morceau reprendre, et assumer",
            "Relancer le roll jusqu'à retomber juste",
            "Arrêter la musique et s'excuser au micro",
            "Monter le volume pour masquer",
          ],
          correctIndex: 0,
          explanation:
            "Tenter de rattraper un roll raté l'aggrave ; l'assurance et le retour à la grille naturelle effacent l'erreur.",
        },
        {
          question: "Combien de gestes d'effets suffisent à couvrir l'essentiel d'un set ?",
          options: [
            "Environ 5 gestes maîtrisés à l'automatisme",
            "Au moins 20 effets différents",
            "Un seul : le flanger",
            "Aucun, les effets sont accessoires",
          ],
          correctIndex: 0,
          explanation:
            "Filtre, echo out, reverb de break, roll de montée et une ponctuation rare couvrent 95 % des situations.",
        },
        {
          question: "Après une reverb qui a noyé le mix, quel est le bon rattrapage ?",
          options: [
            "Couper l'effet et offrir 30 secondes de son sec pour nettoyer les oreilles",
            "Ajouter un echo par-dessus",
            "Baisser le volume général pendant 2 minutes",
            "Passer immédiatement au morceau suivant",
          ],
          correctIndex: 0,
          explanation:
            "Le passage sec recrée le contraste et refait apprécier la définition du son.",
        },
      ],
    },
  ],
};

export default courseData;
