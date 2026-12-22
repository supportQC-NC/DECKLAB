// Contenu du cours « Enchaînements & phrasé musical » (DEC-024).
// Rédigé pour DeckLab — modifiable ensuite depuis Administration → Formations.

const course = {
  title: "Enchaînements & phrasé musical : mixer au bon moment",
  slug: "enchainements-et-phrase-musical",
  description:
    "Le cours fondamental du mix : comprendre la structure des morceaux (phrases de 8, 16 et 32 temps, intros, build-ups, drops, breaks) et savoir exactement quand et comment enchaîner — transition longue dans un break, cut sur un drop, montées croisées, boucles et effets de sortie.",
  level: "beginner",
  language: "fr",
  coverImage: "/uploads/blog/roue-camelot.png",
  status: "published",
  lessons: [
    {
      title: "Compter la musique : temps, mesures et phrases",
      duration: 15,
      content: `La quasi-totalité des musiques de club est construite sur une grille d'une régularité parfaite. Savoir la compter est LA compétence qui sépare une transition propre d'un enchaînement qui « tombe à côté ». Bonne nouvelle : c'est simple, et ça devient un réflexe en quelques sessions.

## Le temps (beat)

Le **temps** est la pulsation de base — ce que votre pied tape naturellement. À 128 BPM, il y a 128 temps par minute, soit un temps toutes les 0,47 secondes (notre outil **Mesures & Beat FX** vous donne la valeur exacte pour n'importe quel BPM).

## La mesure (bar)

Les temps se groupent par **4** : c'est la mesure, le fameux *four on the floor* de la house et de la techno. Comptez en boucle : **1**-2-3-4, **1**-2-3-4… Le « 1 » est le **temps fort** : c'est presque toujours lui qui porte les changements.

## Les phrases : 8, 16 et 32 temps

Les mesures se groupent à leur tour en **phrases** :

- **2 mesures = 8 temps** : la plus petite brique (un motif de hi-hat, une variation de percussion) ;
- **4 mesures = 16 temps** : une phrase courte — souvent l'espacement des petits changements (un clap qui entre, un filtre qui s'ouvre) ;
- **8 mesures = 32 temps** : la **phrase reine** de la musique club. Les grands événements d'un morceau (début du build-up, drop, break) tombent presque toujours toutes les 8 ou 16 mesures.

## Comment compter en pratique

Ne comptez pas « 1, 2, 3… 32 » — comptez les mesures sur vos doigts : **1**-2-3-4, **2**-2-3-4, **3**-2-3-4… jusqu'à **8**-2-3-4, puis recommencez. Quand vous arrivez à 8, quelque chose change presque toujours dans le morceau. Si rien ne change à 8, ça changera à 16.

## Exercice de la leçon

Prenez 3 morceaux que vous aimez. Pour chacun :

1. Trouvez le temps fort (le « 1 ») à l'oreille.
2. Comptez les mesures par groupes de 8 pendant 2 minutes.
3. Notez à quelles mesures surviennent les changements (nouvel élément, break, drop).

Vous verrez : **tout tombe sur la grille**. Cette grille est votre carte — les leçons suivantes vous apprennent à vous en servir pour enchaîner.`,
    },
    {
      title: "Anatomie d'un morceau club : intro, build-up, drop, break, outro",
      duration: 15,
      content: `Avant de savoir OÙ mixer, il faut savoir reconnaître les régions d'un morceau. La structure type d'un titre club (house, techno, EDM — avec des variantes) ressemble à ceci :

\`\`\`structure
Intro | 16 | 3
Couplet | 16 | 5
Build-up | 8 | 8
Drop 1 | 32 | 10
Break | 16 | 4
Build-up | 8 | 9
Drop 2 | 32 | 10
Outro | 16 | 2
\`\`\`

*Chaque bloc est une région : sa largeur est sa durée en mesures, sa hauteur son niveau d'énergie.*

## L'intro

Souvent **16 à 32 mesures** volontairement dépouillées : kick, percussions, une nappe. Elle existe **pour vous** : c'est la zone prévue pour superposer le morceau entrant sur le morceau sortant sans conflit mélodique. Plus l'intro est percussive et neutre, plus elle est facile à mixer.

## Le build-up (la montée)

La tension monte : snare roll, montée de filtre, white noise, la basse qui disparaît… Le build-up annonce le drop — généralement sur **8 ou 16 mesures**. C'est un repère sonore impossible à rater, même sans compter.

## Le drop

Le moment de relâchement : la basse et le kick reviennent en pleine puissance, le thème principal joue. C'est le **sommet d'énergie** du morceau. Les drops arrivent par phrases de **16 ou 32 mesures**, souvent en deux vagues (drop 1, respiration, drop 2).

## Le break (breakdown)

Le morceau « respire » : le kick s'arrête ou s'allège, place aux mélodies, nappes et vocaux. Les breaks durent typiquement **16 à 32 mesures** et se terminent presque toujours… par un build-up qui relance le drop. Le break est l'autre grande zone de mix — on y reviendra en détail.

## L'outro

Le miroir de l'intro : le morceau se dépouille progressivement pour vous laisser sortir proprement. Beaucoup de DJs n'attendent jamais l'outro (on sort avant, sur une fin de phrase), mais elle est votre filet de sécurité.

## La carte mentale du DJ

Visualisez chaque morceau comme : **INTRO → [couplet] → BUILD → DROP → BREAK → BUILD → DROP → OUTRO**. En préparation de set, repérez ces régions et posez des **points cue** : début de l'intro, premier drop, début du break. Votre logiciel affiche la waveform — les drops se voient (bloc dense), les breaks aussi (creux).

## Exercice de la leçon

Sur 5 morceaux de votre bibliothèque, posez 4 points cue : intro, premier build-up, premier drop, premier break. Notez la longueur de chaque région en mesures. Vous constaterez que 8, 16 et 32 reviennent sans cesse — c'est tout l'objet de la leçon précédente.`,
    },
    {
      title: "La règle d'or du phrasé : entrer et sortir au bon moment",
      duration: 20,
      content: `Vous savez compter, vous savez reconnaître les régions. Voici la règle qui gouverne tous les enchaînements, quel que soit le style :

## La règle

> **Alignez les débuts de phrases.** Le « 1 » d'une phrase du morceau entrant doit tomber sur le « 1 » d'une phrase du morceau sortant.

Si cette règle est respectée, les événements des deux morceaux (drops, breaks, montées) resteront synchronisés pendant toute la transition. Si elle ne l'est pas, même avec un calage tempo parfait, votre mix sonnera « décalé » : le drop du morceau B tombera au milieu d'une phrase du morceau A, et le public le ressentira sans savoir pourquoi.

## Le phrase matching, pas à pas

1. **Repérez la fin de phrase** du morceau qui joue (comptez vos mesures : 7-2-3-4, **8**-2-3-4 → la prochaine mesure est un début de phrase).
2. **Lancez le morceau entrant sur son premier temps d'intro** exactement sur ce « 1 » (votre point cue posé en leçon 2 sert à ça).
3. Les deux morceaux déroulent maintenant leurs phrases **en parallèle** : vous savez à l'avance quand le prochain événement arrivera des deux côtés.

## Choisir sa fenêtre de transition

Le phrasé vous donne aussi le CONTRAT de la transition : si l'intro du morceau B dure 32 mesures, vous avez 32 mesures pour faire votre fondu avant que B « parle » vraiment (mélodie, vocal). Trois fenêtres classiques :

- **Outro de A sur intro de B** : la plus sûre — deux zones neutres superposées ;
- **Break de A sur intro de B** : plus musical (leçon 4) ;
- **Fin de drop de A → drop de B** : le cut spectaculaire (leçon 5).

## L'astuce des 4 derniers temps

Beaucoup de morceaux « annoncent » leur fin de phrase : un roulement, un silence d'un demi-temps, une cymbale. Apprenez à entendre ces marqueurs — ils confirment votre comptage sans regarder l'écran.

## Exercice de la leçon

Choisissez deux morceaux au même BPM que vous connaissez bien. Sans toucher aux EQ, entraînez-vous UNIQUEMENT à lancer le second pile sur un début de phrase du premier — 10 fois de suite. Sync autorisé pour le tempo : l'exercice porte sur le **moment du lancement**, pas sur le calage. Quand 8 lancements sur 10 tombent juste, passez à la leçon suivante.`,
    },
    {
      title: "Mixer dans les breaks : la transition longue et mélodique",
      duration: 20,
      content: `Le break est la fenêtre de mix préférée des DJs house, trance et mélodique : le kick du morceau sortant s'efface, l'espace se libère — c'est le moment d'installer le morceau suivant en douceur.

## Pourquoi le break est idéal

- Le kick de A disparaît → **pas de conflit de basses** quand B entre ;
- l'énergie redescend naturellement → le public accepte un changement ;
- le break se termine par un build-up → vous pouvez faire **relancer l'énergie par le drop de B** au lieu de celui de A : le public ne voit rien, le set ne retombe jamais.

## La transition type (pas à pas)

Hypothèse : A jouera son break dans 32 mesures, B a une intro percussive de 32 mesures.

1. **Préparation** : B calé au tempo, EQ basses de B **coupées**, volume à zéro, point cue sur le début d'intro.
2. **Lancement** : au début du break de A (début de phrase !), lancez B et montez progressivement son volume. Les percussions de B remplissent le vide laissé par le kick de A.
3. **L'échange des basses** : moment clé. Quand le build-up de A arrive (ou juste avant le drop de B) : **coupez les basses de A, ouvrez celles de B** — sur un temps fort, en un geste franc d'un demi-seconde. Jamais deux basses en même temps.
4. **La bascule** : laissez le drop de B prendre le lead. Baissez progressivement les médiums puis le volume de A pendant les 8-16 mesures suivantes.
5. **Sortie** : A disparaît — personne n'a entendu de rupture.

\`\`\`structure
# Morceau A (sortant)
Drop | 32 | 10
Break | 16 | 4
Build-up | 8 | 8
Sortie | 16 | 2
==
# Morceau B (entrant)
. | 32 | 0
Intro | 24 | 3
Drop | 32 | 10
\`\`\`

*B est lancé au début du break de A (mesure 32). L'échange de basses se fait pendant le build-up de A (mesures 48-56) — et c'est le drop de B qui relance l'énergie, pile mesure 56.*

## Gérer les mélodies qui se chevauchent

Dans un break, A « parle » (nappes, vocal, mélodie). Deux garde-fous :

- choisissez un B **harmoniquement compatible** (roue Camelot : même clé, ±1, relative — voir notre cours d'article et l'outil Roue Camelot) ;
- gardez les **médiums de B fermés** tant que la mélodie de A occupe l'espace, et ouvrez-les quand A se tait.

## Variante : le long blend

Sur deux morceaux progressifs compatibles, la transition peut durer **64 mesures ou plus** : les deux morceaux coexistent, vous sculptez aux EQ (leçon type radio/club lounge). Règle inchangée : une seule basse à la fois, et tout commence sur des débuts de phrases.

## Exercice de la leçon

Construisez UNE transition break→intro parfaite entre deux morceaux choisis avec la roue Camelot. Répétez-la 5 fois, enregistrez la 5ᵉ, réécoutez : l'échange de basses doit être inaudible.`,
    },
    {
      title: "Mixer sur les drops : le cut, le swap et le double drop",
      duration: 20,
      content: `À l'opposé de la transition longue : les enchaînements d'énergie, où l'on passe d'un morceau à l'autre **au sommet**. Indispensables en EDM, big room, bass music — et redoutables d'efficacité quand ils tombent juste.

## Le cut (coupe franche)

Le principe : remplacer A par B **instantanément**, pile sur un temps fort.

1. B est calé, prêt sur son drop (point cue posé SUR le premier temps du drop).
2. Repérez la fin de phrase du drop de A (16 ou 32 mesures après son début).
3. Sur le « 1 » suivant : **crossfader d'un coup** (ou volume A à zéro + lancement de B simultanés).

Le secret est dans le comptage : un cut au milieu d'une phrase sonne comme une erreur ; le même cut en fin de phrase sonne comme une intention. Astuce : coupez après le **dernier temps** de la phrase de A — le silence d'un demi-temps avant le drop de B décuple l'impact.

## Le swap de dernier temps (avec build-up)

Variante plus musicale : utilisez le **build-up de A** comme rampe… vers le drop de B.

1. Pendant le build-up de A, B est lancé en sourdine, son drop arrivant exactement à la fin du build (comptez : si le build de A dure 8 mesures, lancez B 8 mesures avant son drop).
2. Au sommet de la montée : volume A coupé, volume B ouvert — le drop qui tombe est celui de B.

Le public vit une montée et un drop « normaux »… mais vous avez changé de morceau au passage.

\`\`\`structure
# Morceau A
Drop | 32 | 10
Build-up | 8 | 9
Drop (jamais joué) | 16 | 5
==
# Morceau B
. | 32 | 0
Intro (en sourdine) | 8 | 2
Drop | 32 | 10
\`\`\`

*Le build-up de A (mesures 32-40) sert de rampe… au drop de B (mesure 40). Le drop prévu de A ne joue jamais.*

## Le double drop

Le graal spectaculaire : **les deux drops jouent en même temps**.

- Réservé aux morceaux harmoniquement compatibles et aux drops complémentaires (l'un porte la basse, l'autre le lead) ;
- alignez les drops à la mesure près (points cue + comptage, leçon 3) ;
- gérez les basses : gardez UNE basse dominante, l'autre en retrait aux EQ ;
- tenez 8-16 mesures maximum, puis laissez un seul morceau.

Entraînez-le à la maison 10 fois avant de le tenter en public : raté, c'est une bouillie ; réussi, c'est le moment du set dont tout le monde se souvient.

## Exercice de la leçon

Sur deux morceaux au même BPM : 10 cuts fin-de-phrase → drop. Puis essayez UN swap de build-up. Enregistrez-vous ; un cut est réussi quand, à la réécoute, il semble « écrit » dans la musique.`,
    },
    {
      title: "Utiliser les build-ups : tension croisée et montées",
      duration: 15,
      content: `Le build-up n'est pas qu'un signal : c'est un **outil de mix** à part entière. Bien utilisé, il soude vos transitions ; mal géré, il crée des doubles montées cacophoniques.

## La règle des montées : une seule à la fois

Deux build-ups simultanés (snare rolls + white noise des deux côtés) saturent le spectre et stressent l'oreille. Si vos deux morceaux arrivent à leurs montées en même temps :

- **étouffez celle de A** (baissez médiums/aigus de A) et laissez la montée de B briller, ou l'inverse ;
- ou **décalez d'une phrase** : laissez passer le build de A, mixez sur la phrase suivante.

## La tension croisée (technique avancée)

Le principe : utiliser la montée de A pour introduire B, mais résoudre sur B.

1. Pendant les 8 dernières mesures du build-up de A, faites entrer les percussions de B (basses coupées).
2. Au sommet : au lieu du drop de A → **cut sur le drop de B** (leçon 5).
3. Effet : la tension de A se résout dans B. Le public suit l'énergie, pas les morceaux.

## Fabriquer sa propre montée

Pas de build-up là où il vous en faut un ? Créez-le :

- **montée de filtre** : high-pass progressif sur A pendant 8 mesures (la basse s'évapore, la tension monte) ;
- **boucle resserrée** : bouclez 4 mesures de A, puis 2, puis 1, puis 1/2 — l'accélération crée l'urgence (roll) ;
- **bruit blanc / riser** d'un sample pad si votre matériel en dispose.

Résolvez TOUJOURS sur un temps fort de B : une tension créée doit être payée.

## Lire l'énergie du dancefloor

Le build-up est aussi un contrat avec le public : n'enchaînez pas trois gros builds/drops d'affilée — l'arme s'émousse. Alternez : transition longue (leçon 4), puis énergie (leçon 5), puis respiration. Le phrasé de votre SET compte autant que celui de vos morceaux.

## Exercice de la leçon

Travaillez la montée de filtre : sur un morceau seul, créez une fausse montée de 8 mesures au filtre + boucle resserrée, et résolvez sur le drop du MÊME morceau relancé au point cue. Quand c'est propre, faites-le résoudre sur le drop d'un AUTRE morceau.`,
    },
    {
      title: "Boucles, FX et sorties de secours : echo out, filtres, backspin",
      duration: 15,
      content: `Dernière famille d'outils : ceux qui prolongent, maquillent ou interrompent. Ils servent à la fois à embellir les transitions… et à vous sauver quand quelque chose tourne mal.

## La boucle (loop), prolongateur universel

Le problème classique : l'outro de A est trop courte pour l'intro de B. Solution : **bouclez 4 ou 8 mesures** de la fin de A — vous venez de fabriquer une outro infinie. Règles :

- bouclez une zone **neutre** (percussive, sans vocal coupé au milieu d'un mot) ;
- posez la boucle sur une **longueur de phrase** (4 ou 8 mesures, jamais 3) ;
- sortez de la boucle sur un début de phrase de B.

La boucle est aussi votre frein d'urgence : B n'est pas prêt ? Bouclez A, personne ne le saura.

## L'echo out (la sortie élégante)

Pour terminer A sans attendre son outro : au dernier temps d'une phrase, **envoyez l'écho/delay (3/4 ou 1/2 temps) et coupez le volume de A** — la queue d'écho remplit l'espace pendant que B prend la suite. C'est LA sortie propre universelle : elle fonctionne entre deux styles, deux BPM différents, ou pour créer une respiration avant un morceau fort.

## Le filtre, couteau suisse

- **High-pass sur A montant** pendant 8 mesures = A s'efface par le bas, B peut poser sa basse ;
- **Low-pass sur B** à l'entrée = B arrive feutré, puis s'ouvre en grand sur un temps fort ;
- un seul filtre à la fois : deux morceaux filtrés simultanément = plus personne ne porte le mix.

## Le backspin (le point d'exclamation)

Sur un temps fort : frein/backspin sur A → silence d'un demi-temps → **drop de B**. Spectaculaire, typé hip-hop/bass music. À doser : une fois par set, pas une fois par transition.

## Les sorties de secours (à connaître par cœur)

Quelque chose cloche (mauvais calage, mauvaise clé, morceau lancé trop tôt) ? Trois réflexes, du plus doux au plus franc :

1. **Echo out** de l'intrus et on respire ;
2. **boucle** sur le morceau sain pendant qu'on se repose ;
3. **cut assumé** fin de phrase vers un morceau refuge que vous connaissez par cœur (ayez-en toujours un prêt).

Une erreur gérée en 2 secondes avec un effet s'appelle… un effet. Le public ne connaît pas vos intentions.

## Exercice de la leçon

Entraînez chacune des 3 sorties de secours volontairement : créez le problème (lancez un morceau au mauvais moment) et rattrapez-le, 5 fois par technique.`,
    },
    {
      title: "Les erreurs classiques et votre plan d'entraînement",
      duration: 20,
      content: `Dernière leçon : consolidons. Voici les fautes que commettent 90 % des DJs débutants sur les enchaînements — et le programme pour ancrer définitivement le phrasé.

## Les 7 erreurs classiques

1. **Mixer hors phrase** — la transition techniquement propre mais lancée au milieu d'une phrase. *Remède : leçon 3, comptage systématique.*
2. **Deux basses en même temps** — le bas du spectre devient une bouillie sourde. *Remède : l'échange de basses en un geste (leçon 4).*
3. **Lancer B trop tard** — l'outro de A s'épuise, trou d'énergie. *Remède : préparer B pendant le drop de A, pas pendant son outro ; boucle de secours.*
4. **Le double build-up** — deux montées simultanées. *Remède : leçon 6, une tension à la fois.*
5. **Vouloir tout mixer long** — certains morceaux appellent un cut, pas un blend de 64 mesures. *Remède : choisir la technique selon les régions disponibles (break ? drop ? intro percussive ?).*
6. **Ignorer l'harmonie** — transition rythmiquement parfaite mais tonalement fausse. *Remède : la roue Camelot (outil DeckLab) et l'article « Mix harmonique » du blog.*
7. **Regarder l'écran au lieu d'écouter** — la waveform aide, l'oreille décide. *Remède : un exercice sur deux se fait écran caché.*

## Votre plan d'entraînement (4 semaines, 30 min/jour)

**Semaine 1 — Le comptage.** Compter les phrases sur 5 morceaux/jour (leçon 1) + poser les points cue structure (leçon 2). Jours 5-7 : lancements en début de phrase (leçon 3), écran caché un jour sur deux.

**Semaine 2 — Le break.** Une transition break→intro par jour, morceaux choisis à la roue Camelot. Vendredi : enregistrez un mini-mix de 3 morceaux, réécoutez en notant chaque transition sur 10.

**Semaine 3 — L'énergie.** Cuts fin-de-phrase (10/jour), puis swaps de build-up. Jour 6 : tentez un double drop sur un duo préparé. Jour 7 : mini-mix enregistré mêlant UNE transition longue et UN cut.

**Semaine 4 — L'autonomie.** Chaque jour, 20 minutes de mix libre avec une contrainte tournante : lundi tout au break, mardi tout en cut, mercredi une sortie de secours volontaire par transition, jeudi écran caché, vendredi set de 30 minutes enregistré. Réécoutez le set du vendredi : comparez-le à votre enregistrement de la semaine 2 — la différence vous surprendra.

## Pour aller plus loin sur DeckLab

- **Outil Roue Camelot** : choisissez des morceaux compatibles avant chaque exercice ;
- **Outil Mesures & Beat FX** : les durées exactes de vos phrases à n'importe quel BPM ;
- **Générateur de routines** : des variantes d'exercices à l'infini ;
- **AI Set Builder** : faites analyser l'ordre de vos sets d'entraînement.

Le phrasé n'est pas un détail technique : c'est la grammaire de votre langage de DJ. Maintenant, aux platines !`,
    },
  ],
};

export default course;
