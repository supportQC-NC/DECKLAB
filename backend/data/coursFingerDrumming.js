// backend/data/coursFingerDrumming.js — cours « Performance pads & finger
// drumming » : hot cues joués, routines de pads, jeu rythmique au doigt.
// Contenu original DeckLab (DEC-076).

const courseData = {
  title: "Performance pads & finger drumming",
  slug: "performance-pads-et-finger-drumming",
  description:
    "Tes pads ne servent pas qu'à lancer des cues : ils transforment les platines en instrument. Hot cues joués en rythme, juggling de phrases, finger drumming sur samples — ce cours construit ta technique du doigt, du premier tap propre aux routines de performance.",
  level: "intermediate",
  language: "fr",
  status: "published",
  lessons: [
    // ============================================================ 1
    {
      title: "Les pads comme instrument : changer de regard",
      duration: 10,
      content: `Sur tous les contrôleurs modernes, huit pads par deck attendent sous tes doigts. La plupart des DJs s'en servent pour LANCER des choses. Ce cours t'apprend à en JOUER.

## Lancer vs jouer

- **Lancer** : appuyer sur un pad pour démarrer un cue, une boucle, un sample — un geste utilitaire, hors du temps musical.
- **Jouer** : frapper les pads EN RYTHME, comme un percussionniste — le pad devient une note, ton doigt devient une baguette.

La différence s'entend immédiatement : un hot cue relancé 4 fois EN RYTHME sur les temps, c'est déjà de la musique. Le même cue appuyé « à peu près », c'est un accident.

## Ce que tu vas construire dans ce cours

1. **La frappe propre** : précision, rebond, indépendance des doigts (leçons 2-3).
2. **Le cue juggling** : rejouer les phrases d'un morceau pour le restructurer en direct (leçons 4-5).
3. **Le finger drumming** : jouer des rythmes sur des samples de batterie (leçons 6-7).
4. **Les routines** : assembler le tout en séquences de performance (leçon 8).

## Le matériel : ce qu'il faut vraiment

N'importe quel contrôleur à pads convient pour commencer. Ce qui compte :
- **Des pads sensibles à la vélocité** (pour le finger drumming expressif) — bonus, pas obligatoire au début.
- **Le mode de pads correct** : hot cue pour le juggling, sampler pour le drumming. Apprends à basculer entre modes SANS regarder.
- **Un métronome** : l'outil de 90 % de ton entraînement (celui des DJ Tools DeckLab fait l'affaire).

## L'état d'esprit : c'est de la batterie

Le finger drumming s'apprend comme un instrument de percussion : lentement, en rythme, avec des répétitions courtes et quotidiennes. 15 minutes par jour battent 3 heures le dimanche. Et TOUT se travaille au métronome — la vitesse vient seule, la précision jamais.

## Exercice de la leçon

Pose un hot cue sur le premier temps d'un drop que tu adores. Métronome du morceau en tête, relance ce cue 8 fois de suite PILE sur le temps 1 de chaque mesure. Enregistre : les 8 relances forment-elles un rythme régulier ? Voilà ton point de départ mesurable.`,
      quiz: [
        {
          question: "Quelle est la différence entre « lancer » et « jouer » un pad ?",
          options: [
            "Jouer = frapper en rythme comme un percussionniste ; lancer = geste utilitaire hors du temps",
            "Jouer nécessite un contrôleur haut de gamme",
            "Lancer est réservé aux boucles",
            "Il n'y a aucune différence",
          ],
          correctIndex: 0,
          explanation:
            "Le même pad devient musical dès que la frappe s'aligne sur le temps.",
        },
        {
          question: "Quel outil accompagne 90 % de l'entraînement aux pads ?",
          options: [
            "Le métronome",
            "La reverb",
            "Le SYNC",
            "L'écran de waveform",
          ],
          correctIndex: 0,
          explanation:
            "Comme pour la batterie : tout se travaille au métronome, la vitesse vient ensuite.",
        },
        {
          question: "Quel rythme d'entraînement fait progresser le plus vite ?",
          options: [
            "15 minutes par jour",
            "3 heures le dimanche uniquement",
            "Une session par mois",
            "Uniquement en soirée devant public",
          ],
          correctIndex: 0,
          explanation:
            "La motricité fine se construit par répétition quotidienne courte, comme tout instrument.",
        },
      ],
    },
    // ============================================================ 2
    {
      title: "La frappe : précision, rebond et position des mains",
      duration: 13,
      content: `Avant les rythmes, le geste. Une bonne frappe de pad, c'est 50 % de ta future vitesse et 100 % de ta précision.

## L'anatomie d'une bonne frappe

- **Le bout du doigt, pas la pulpe à plat** : la surface de contact minimale donne l'attaque la plus nette et le meilleur contrôle de vélocité.
- **Le rebond** : le doigt REBONDIT sur le pad comme une baguette sur une peau — il ne reste pas collé. Frappe-rebond, frappe-rebond. Un doigt qui s'écrase est un doigt en retard pour la frappe suivante.
- **Le poignet stable, les doigts mobiles** : le mouvement vient des doigts et un peu de la main, pas du bras entier. Si ton épaule travaille, tu fatigueras en 2 minutes.

## La position des mains

Mains au-dessus des pads, poignets légèrement surélevés (pas cassés vers le bas), doigts courbés naturellement comme sur un clavier de piano. Index et majeur sont tes frappeurs principaux ; pouce et annulaire viendront plus tard.

## Les trois exercices fondateurs (au métronome, 70 BPM)

1. **Simples** : index droit sur un pad, une frappe par clic. 2 minutes. Puis majeur droit. Puis index gauche, majeur gauche. La régularité PARFAITE à 70 BPM avant d'accélérer.
2. **Alternés** : index-majeur-index-majeur sur le même pad, une frappe par clic. Le défi : que les deux doigts sonnent IDENTIQUES (même force, même timing).
3. **Doubles** : deux frappes par clic (croches). D'abord un doigt, puis en alternance. C'est ici que le rebond devient vital.

## La règle des 80 %

N'augmente le tempo que lorsque tu réussis 80 % des frappes proprement à la vitesse actuelle. 70 → 80 → 90 → 100 BPM : la progression sur deux semaines est spectaculaire si tu ne triches pas sur les paliers.

## Exercice de la leçon

Les trois exercices fondateurs, 10 minutes au total, au métronome DeckLab à 70 BPM. Note ton palier de départ pour chaque exercice — ce sont tes chiffres de référence pour mesurer ta progression.`,
      quiz: [
        {
          question: "Pourquoi le doigt doit-il rebondir sur le pad ?",
          options: [
            "Un doigt qui s'écrase est en retard pour la frappe suivante",
            "Pour protéger le pad",
            "Pour faire plus de bruit",
            "C'est purement esthétique",
          ],
          correctIndex: 0,
          explanation:
            "Le rebond, comme celui d'une baguette de batterie, conditionne la vitesse et l'endurance.",
        },
        {
          question: "D'où vient le mouvement d'une bonne frappe ?",
          options: [
            "Des doigts et un peu de la main — poignet stable, pas du bras entier",
            "De l'épaule",
            "Du coude",
            "Du buste",
          ],
          correctIndex: 0,
          explanation:
            "Le bras entier fatigue en 2 minutes ; les doigts mobiles sur poignet stable tiennent des heures.",
        },
        {
          question: "Quand peut-on augmenter le tempo d'un exercice ?",
          options: [
            "Quand 80 % des frappes sont propres à la vitesse actuelle",
            "Toutes les 5 minutes",
            "Dès la première réussite",
            "Jamais, on reste à 70 BPM",
          ],
          correctIndex: 0,
          explanation:
            "La règle des 80 % garantit que la vitesse se construit sur la précision, pas sur l'à-peu-près.",
        },
      ],
    },
    // ============================================================ 3
    {
      title: "Indépendance des doigts et motifs à deux mains",
      duration: 14,
      content: `Un batteur joue kick, caisse claire et charley avec des membres différents. Tes doigts vont apprendre la même indépendance.

## Le mapping mental : chaque doigt, son rôle

Sur une configuration classique de finger drumming (4 pads bas) :
- **Pouce ou index gauche → KICK** (pad en bas à gauche).
- **Index/majeur droit → CAISSE CLAIRE (snare)** (pad en bas, deuxième).
- **Majeur/annulaire droit → CHARLEY (hi-hat)** (pad au-dessus).

Fige TON mapping et n'en change plus : l'automatisme vient de la constance (exactement comme les cue points standardisés).

## Les motifs fondateurs (au métronome, 60-70 BPM)

1. **Le four-on-the-floor** : kick sur chaque temps (1-2-3-4), charley sur les contretemps (« et »). C'est LE motif house — ton premier beat complet à deux doigts.
2. **Le backbeat** : kick sur 1 et 3, snare sur 2 et 4. La base du hip-hop et du rock. Ajoute le charley en croches quand les deux premiers sont solides.
3. **Le motif brisé** : kick sur 1, « et-de-2 », et 4 — l'esprit breakbeat/garage. Plus dur : le kick quitte la régularité pendant que le charley la garde.

## La méthode de décomposition

Pour TOUT nouveau motif : 1) chaque voix SEULE au métronome (kick seul, puis snare seul, puis charley seul) ; 2) les voix DEUX par deux ; 3) le motif complet, lentement ; 4) accélération par paliers de 5 BPM (règle des 80 %).

Jamais l'inverse. Le cerveau apprend les superpositions à partir de couches maîtrisées — pas en force.

## Compter à voix haute

Pendant l'apprentissage, compte : « 1-et-2-et-3-et-4-et ». À voix haute, vraiment. Ça paraît scolaire ; c'est le secret des percussionnistes : la voix ancre la subdivision dans le corps bien plus vite que l'écoute seule.

## Exercice de la leçon

Monte le four-on-the-floor et le backbeat par la méthode de décomposition, à 65 BPM. Objectif de la semaine : les deux motifs stables à 90 BPM, en comptant à voix haute. Enregistre une minute de chaque pour mesurer.`,
      quiz: [
        {
          question: "Pourquoi figer son mapping de doigts (kick, snare, charley) ?",
          options: [
            "L'automatisme vient de la constance — comme pour les cue points standardisés",
            "Les pads ne fonctionnent qu'ainsi",
            "Pour pouvoir en changer chaque semaine",
            "C'est une règle de sécurité",
          ],
          correctIndex: 0,
          explanation:
            "Un mapping constant libère le cerveau : les doigts savent, la tête pense musique.",
        },
        {
          question: "Quelle est la méthode pour apprendre un nouveau motif rythmique ?",
          options: [
            "Chaque voix seule, puis deux par deux, puis le motif complet lentement",
            "Le motif complet à pleine vitesse immédiatement",
            "Regarder des vidéos sans pratiquer",
            "Commencer par l'improvisation",
          ],
          correctIndex: 0,
          explanation:
            "La décomposition construit les superpositions sur des couches maîtrisées.",
        },
        {
          question: "À quoi sert de compter à voix haute pendant l'apprentissage ?",
          options: [
            "La voix ancre la subdivision dans le corps plus vite que l'écoute seule",
            "À impressionner le public",
            "À respirer régulièrement",
            "Ça ne sert à rien",
          ],
          correctIndex: 0,
          explanation:
            "C'est le secret des percussionnistes : dire « 1-et-2-et » synchronise corps et subdivision.",
        },
      ],
    },
    // ============================================================ 4
    {
      title: "Cue juggling : rejouer un morceau avec ses hot cues",
      duration: 15,
      content: `Le cue juggling applique ta frappe aux hot cues : tu REJOUES les phrases d'un morceau dans un autre ordre, en rythme — le morceau devient un clavier.

## Le principe

Chaque hot cue est un point de départ instantané. Frappé en rythme, il devient une « note » : relancer le cue du drop sur chaque temps 1, c'est répéter la phrase ; alterner entre deux cues, c'est recomposer la structure. Le quantize (voir plus bas) t'assiste — mais le geste doit être bon d'abord.

## Les cues de juggling : un balisage spécial

En plus de ton système A/B/C/D (cours Préparation), balise les morceaux à juggler avec des cues JOUABLES :
- Un cue sur le PREMIER temps du drop (le plus important).
- Un cue sur une frappe vocale forte (un mot percutant).
- Un cue sur un impact ou un élément signature (le stab, la sirène, la note de basse).

Trois cues jouables bien choisis > huit cues posés au hasard.

## Les figures de base

1. **La relance (loop manuelle)** : frappe le même cue sur chaque temps 1 de mesure → la première mesure du drop se répète à l'infini, TANT QUE TU FRAPPES en rythme. C'est une boucle vivante — ta version jouée du bouton loop.
2. **Le resserrement** : relance le cue tous les 4 temps, puis tous les 2, puis chaque temps, puis en croches → la montée mitraillette, jouée à la main (cousine du roll de la leçon Effets, mais avec TON groove).
3. **L'aller-retour** : alterne deux cues (intro/drop, couplet/refrain) en rythme → tu recomposes la structure en direct.

## Le quantize : ami et béquille

Le quantize magnétise tes frappes sur la grille : frappe approximative, résultat parfait. Utilise-le EN PERFORMANCE (le public mérite la précision) mais entraîne-toi SANS (ou réglé fin, 1/4 de temps) : si tu ne sais frapper qu'avec l'aimant, ton groove n'existe pas — et le jour où la grille est fausse, tout s'écroule.

## Exercice de la leçon

Choisis UN morceau avec un drop franc. Pose les 3 cues jouables. Travaille : 2 minutes de relance propre, puis le resserrement complet (4-2-1-croches), puis 2 minutes d'aller-retour intro/drop. Quantize OFF à 70 % du tempo, puis ON à tempo réel. Enregistre la version finale.`,
      quiz: [
        {
          question: "Qu'est-ce que la « relance » en cue juggling ?",
          options: [
            "Frapper le même cue sur chaque temps 1 : la phrase se répète comme une boucle vivante",
            "Redémarrer le morceau depuis le début",
            "Changer de deck rapidement",
            "Monter le volume progressivement",
          ],
          correctIndex: 0,
          explanation:
            "C'est la version jouée du bouton loop — elle vit tant que la frappe reste en rythme.",
        },
        {
          question: "Pourquoi s'entraîner quantize OFF alors qu'on joue quantize ON ?",
          options: [
            "Sans l'aimant, le groove réel se construit — et on survit aux grilles fausses",
            "Le quantize abîme les cues",
            "C'est plus rapide",
            "Le quantize est payant",
          ],
          correctIndex: 0,
          explanation:
            "Le quantize est une assistance de performance, pas un substitut de technique.",
        },
        {
          question: "Combien de cues « jouables » faut-il baliser pour le juggling ?",
          options: [
            "Trois bien choisis (drop, frappe vocale, élément signature)",
            "Les huit pads obligatoirement",
            "Un seul suffit toujours",
            "Vingt minimum",
          ],
          correctIndex: 0,
          explanation:
            "Trois points de jeu maîtrisés offrent plus de musique que huit cues posés au hasard.",
        },
      ],
    },
    // ============================================================ 5
    {
      title: "Boucles et rolls de pads : sculpter le temps",
      duration: 13,
      content: `Les modes LOOP et ROLL de tes pads complètent le juggling : là où le cue relance, la boucle CAPTURE et le roll SUSPEND.

## Boucle vs roll : la différence cruciale

- **Loop** : le morceau TOURNE dans la boucle — quand tu la fermes, la lecture continue depuis la boucle. Tu as déplacé le morceau.
- **Roll (loop roll)** : le morceau continue d'avancer EN DESSOUS pendant que le roll joue — quand tu lâches, la lecture reprend là où le morceau SERAIT arrivé. La structure est intacte.

Conséquence : le roll est l'outil des figures SANS RISQUE (tu retombes toujours sur tes pieds), la boucle est l'outil des RESTRUCTURATIONS (prolonger une intro, étendre un break).

## La boucle comme outil de construction

- **Étendre une intro trop courte** : boucle de 8 temps sur l'intro → le temps de caler et préparer ta transition tranquillement. C'est l'usage n°1 en mix classique.
- **Le break infini** : boucle sur le break pendant que tu prépares autre chose (une greffe de stems, un morceau surprise) — la piste plane, toi tu travailles.
- **La demi-boucle de tension** : boucle de 4 → 2 → 1 temps avant un drop : la montée par resserrement, version automatique du resserrement joué de la leçon 4.

## Le roll comme ponctuation jouée

Les pads de roll (1/4, 1/8, 1/16) se JOUENT : un appui bref de roll 1/8 sur le dernier temps d'une phrase = un sursaut rythmique ; des appuis alternés 1/4-1/8-1/4 = un bégaiement groovy. Combine avec tes frappes de cues : cue-cue-roll-cue devient une phrase rythmique complète.

## L'erreur du sur-bouclage

Une boucle qui tourne plus de 30-60 secondes s'entend : la piste sent la répétition exacte et l'énergie s'évente. La boucle est un outil de construction, pas un état permanent — sache toujours POURQUOI la tienne tourne, et referme-la dès que la raison disparaît.

## Exercice de la leçon

Trois ateliers de 5 minutes : 1) étendre l'intro d'un morceau à la boucle et mixer dessus ; 2) la demi-boucle de tension 4-2-1 avant un drop, relâchée PILE sur le temps fort ; 3) improviser des ponctuations au roll sur un morceau entier — en rythme, jamais au hasard.`,
      quiz: [
        {
          question: "Quelle est la différence fondamentale entre loop et roll ?",
          options: [
            "Le roll laisse le morceau avancer dessous : au lâcher, la lecture reprend où elle serait arrivée",
            "Le roll est plus fort en volume",
            "La loop ne fonctionne que sur les drops",
            "Aucune — ce sont deux noms du même outil",
          ],
          correctIndex: 0,
          explanation:
            "Le roll préserve la structure (sans risque) ; la boucle déplace la lecture (restructuration).",
        },
        {
          question: "Quel est l'usage n°1 de la boucle en mix classique ?",
          options: [
            "Étendre une intro trop courte pour caler et préparer sa transition",
            "Remplacer le pitch",
            "Créer des mashups",
            "Nettoyer la grille",
          ],
          correctIndex: 0,
          explanation:
            "La boucle d'intro offre tout le temps nécessaire au calage — le réflexe de confort du DJ.",
        },
        {
          question: "Pourquoi éviter les boucles qui tournent plus d'une minute ?",
          options: [
            "La répétition exacte s'entend et l'énergie de la piste s'évente",
            "Le matériel surchauffe",
            "Les boucles longues sont interdites",
            "Le BPM dérive",
          ],
          correctIndex: 0,
          explanation:
            "La boucle est un échafaudage : on la referme dès que la construction est terminée.",
        },
      ],
    },
    // ============================================================ 6
    {
      title: "Finger drumming : jouer tes premiers beats sur samples",
      duration: 15,
      content: `Place au mode SAMPLER : tes pads déclenchent maintenant des sons de batterie, et les motifs de la leçon 3 deviennent de vrais beats joués par-dessus (ou à la place de) tes morceaux.

## Préparer sa banque de samples

Charge dans le sampler un kit cohérent :
- **Kick** : un kick qui colle à TON style (house ronde, techno sèche, 808 hip-hop).
- **Snare/clap** : l'un OU l'autre pour commencer.
- **Hi-hat fermé** et **hi-hat ouvert**.
- **Un impact/crash** et **un sample signature** (stab, vocal court, FX) pour la ponctuation.

Six pads, pas plus : la contrainte favorise la musique. Vérifie les NIVEAUX de chaque sample (un kick qui écrase tout ruine le jeu) et que les samples sont accordés au style que tu joues.

## Du métronome au morceau

Tes motifs de la leçon 3 (four-on-the-floor, backbeat) se jouent maintenant :
1. **Sur métronome** (confort acquis).
2. **Par-dessus un morceau EN LECTURE** : le défi change — il faut se caler sur le groove existant, pas sur un clic. Commence par ajouter SEULEMENT un charley joué sur un morceau qui en manque, ou un clap sur les 2-4.
3. **Dans les trous** : le vrai art du finger drumming de DJ n'est pas de jouer PAR-DESSUS tout, mais de COMPLÉTER — un fill de toms à la fin d'une phrase, un roll de snare dans une montée, un kick doublé pour relancer.

## Le fill : ta première figure de batteur

Le fill (roulement de transition) des 2 derniers temps d'une phrase : « snare-snare-snare-snare » en croches, puis crash sur le temps 1 suivant. Simple, spectaculaire, et toujours juste s'il atterrit sur le 1. C'est la figure qui fait lever les yeux du public vers tes mains.

## La vélocité : jouer avec des nuances

Si tes pads captent la vélocité, exploite-la : charley doux sur les « et », accents forts sur 2 et 4. Un beat joué TOUT au même volume sonne mécanique ; les nuances font le groove humain — c'est exactement ce qui te distingue d'une boîte à rythmes.

## Exercice de la leçon

Monte ton kit 6 pads. Puis : 5 minutes de backbeat par-dessus un instrumental hip-hop ; 5 minutes de « compléments » (charley et claps seulement) sur un morceau house ; et 10 fills travaillés jusqu'à l'atterrissage parfait sur le 1.`,
      quiz: [
        {
          question: "Pourquoi limiter son kit de finger drumming à environ 6 pads ?",
          options: [
            "La contrainte favorise la musique — et chaque pad reste maîtrisé",
            "Les contrôleurs n'ont que 6 pads",
            "Les samples supplémentaires sont payants",
            "Pour économiser la mémoire",
          ],
          correctIndex: 0,
          explanation:
            "Kick, snare, deux charleys, un impact, une signature : tout un langage tient en six sons maîtrisés.",
        },
        {
          question: "Quel est le vrai art du finger drumming pour un DJ ?",
          options: [
            "Compléter le morceau (fills, accents) plutôt que jouer par-dessus tout",
            "Jouer le plus vite possible",
            "Remplacer tous les morceaux par ses beats",
            "Jouer uniquement pendant les silences",
          ],
          correctIndex: 0,
          explanation:
            "Un fill en fin de phrase ou un charley ajouté valent mieux qu'un tapis de frappes permanent.",
        },
        {
          question: "Pourquoi la vélocité (nuances de frappe) compte-t-elle ?",
          options: [
            "Les nuances font le groove humain — un beat uniforme sonne mécanique",
            "Elle augmente le volume général",
            "Elle synchronise la grille",
            "Elle ne change rien au son",
          ],
          correctIndex: 0,
          explanation:
            "Accents sur 2-4, charleys doux sur les « et » : c'est la dynamique qui différencie du séquenceur.",
        },
      ],
    },
    // ============================================================ 7
    {
      title: "Intégrer le jeu de pads dans un vrai set",
      duration: 14,
      content: `La technique est là. Maintenant, la vraie question de DJ : OÙ et QUAND placer le jeu de pads dans une soirée — et comment le préparer pour que ça tombe juste à tous les coups.

## Les trois fenêtres idéales

1. **La transition augmentée** : un fill de snare joué pour ponctuer l'arrivée du morceau entrant, un impact frappé sur son premier drop. Discret, pro, toujours à sa place — commence par ça.
2. **Le break habité** : pendant un break long, un motif de charley/percussions joué par-dessus maintient la pulsation que le break a retirée. La piste continue de bouger — et te regarde faire.
3. **Le moment signature** : 60-90 secondes de VRAIE performance (juggling + drumming) sur un morceau que le public connaît. Une fois par set. C'est ton « moment des mains » — celui qu'on filme.

## Préparer chaque interventions comme une routine

Chaque intervention de pads en soirée doit avoir été répétée en tant que ROUTINE : séquence écrite (sur quel morceau, quels cues, quel motif, combien de mesures), répétée en entier au moins dix fois, avec sa sortie propre. L'improvisation totale aux pads devant public, c'est pour plus tard — ou pour les batteurs reconvertis.

## La check-list technique avant la soirée

- Les SAMPLES sont-ils chargés sur ce matériel ? (Un sampler vide en plein set = silence gênant. Vérifie À L'INSTALLATION.)
- Le volume du sampler est-il réglé par rapport au master ?
- Le quantize est-il configuré comme à l'entraînement ?
- Les morceaux de routine sont-ils sur la clé, cues en place ?

## Lire la piste (encore et toujours)

Le jeu de pads attire l'attention sur TOI. C'est un cadeau à double tranchant : au peak d'une piste conquise, c'est un feu d'artifice ; devant une piste qui veut juste danser tranquille, c'est une interruption. Les signaux pour dégainer : les regards vers la cabine, les téléphones qui filment, l'énergie qui monte. Les signaux pour s'abstenir : la piste en transe (ne la réveille pas), le début de soirée.

## Exercice de la leçon

Construis UNE routine de transition augmentée (fill + impact sur le drop entrant) et répète-la 10 fois sur la même paire de morceaux. Puis écris la check-list technique personnalisée de TON matériel — elle rejoint ton sac de DJ.`,
      quiz: [
        {
          question: "Quelle est la première intervention de pads à intégrer en soirée ?",
          options: [
            "La transition augmentée : un fill et un impact pour ponctuer l'arrivée du morceau entrant",
            "Un solo de 10 minutes",
            "Le remplacement complet du morceau",
            "Un battle avec l'autre DJ",
          ],
          correctIndex: 0,
          explanation:
            "Discrète et toujours à sa place, c'est la porte d'entrée du jeu de pads en conditions réelles.",
        },
        {
          question: "Combien de « moments signature » de performance par set ?",
          options: [
            "Un seul — 60-90 secondes que le public retient (et filme)",
            "Un par morceau",
            "Au moins cinq",
            "Zéro, c'est réservé aux concours",
          ],
          correctIndex: 0,
          explanation:
            "La rareté fait l'événement : un moment des mains par soirée marque plus que dix.",
        },
        {
          question: "Que vérifier impérativement à l'installation concernant le sampler ?",
          options: [
            "Que les samples sont chargés sur CE matériel et leur volume réglé",
            "La couleur des pads",
            "La version du firmware",
            "Le logo du fabricant",
          ],
          correctIndex: 0,
          explanation:
            "Un pad frappé sur un sampler vide en plein set = le silence le plus long de ta vie.",
        },
      ],
    },
    // ============================================================ 8
    {
      title: "Construire ta routine de performance complète",
      duration: 16,
      content: `Dernière leçon : la ROUTINE — une séquence de performance de 2-3 minutes entièrement composée, répétée et exécutable sous pression. C'est le format des moments signature, des vidéos qui circulent et des concours.

## L'anatomie d'une routine qui fonctionne

Les grandes routines racontent une histoire en trois actes :
1. **L'installation (30-45 s)** : le public reconnaît le morceau, le groove s'installe — tu joues PEU (quelques accents de pads). On comprend que quelque chose se prépare.
2. **Le développement (60-90 s)** : les figures s'enchaînent en INTENSITÉ CROISSANTE — juggling du drop, fills, resserrement, greffe d'un deuxième morceau… Chaque figure est un cran au-dessus de la précédente. Jamais l'inverse.
3. **La résolution (30 s)** : l'explosion finale (le drop complet, le mashup assemblé) puis le retour à la musique « normale ». L'atterrissage est aussi important que le feu d'artifice : il doit être PROPRE.

## La méthode de composition

1. Choisis 1-2 morceaux porteurs (connus du public cible, drops nets, tempos identiques).
2. Liste tes figures maîtrisées (relance, resserrement, fills, aller-retour, roll…) — UNIQUEMENT celles que tu réussis 9 fois sur 10.
3. Ordonne-les en intensité croissante, écris la séquence mesure par mesure (sur papier : « M1-4 : installation / M5-6 : relance drop / M7 : fill … »).
4. Répète par SECTIONS (comme la méthode de décomposition), puis en entier, puis en entier SOUS CONTRAINTE : debout, lumière faible, quelqu'un qui regarde. La pression se répète aussi.

## Filmer : ton juge de paix

Filme chaque exécution complète. La caméra révèle ce que l'oreille pardonne : les hésitations de main, les regards paniqués vers l'écran, les frappes approximatives. Quand la vidéo est montrable, la routine est prête — et tu as au passage ton contenu pour les réseaux et ton profil DeckLab.

## Où aller ensuite

- Le cours **Scratch** : la discipline sœur, pour les mains.
- Le cours **Stems & Live Remix** : tes routines gagneront une dimension entière avec les couches.
- Le **concours de mix mensuel** DeckLab : l'endroit parfait pour tester une routine devant un vrai public.

## Exercice final

Compose, écris, répète et FILME ta routine de 2-3 minutes. Critère de validation : trois exécutions filmées consécutives sans erreur visible. Ensuite, partage-la — communauté DeckLab, réseaux, ou en vrai, au moment signature de ta prochaine soirée. Tes pads sont devenus un instrument : joue.`,
      quiz: [
        {
          question: "Quelle est la structure en trois actes d'une routine réussie ?",
          options: [
            "Installation → développement en intensité croissante → résolution propre",
            "Drop → drop → drop",
            "Improvisation libre du début à la fin",
            "Technique maximale dès la première seconde",
          ],
          correctIndex: 0,
          explanation:
            "La routine raconte une histoire : on installe, on monte cran par cran, on atterrit proprement.",
        },
        {
          question: "Quelles figures inclure dans une routine ?",
          options: [
            "Uniquement celles réussies 9 fois sur 10 à l'entraînement",
            "Toutes les figures connues, même fragiles",
            "Seulement des figures jamais essayées, pour l'adrénaline",
            "Une seule figure répétée 3 minutes",
          ],
          correctIndex: 0,
          explanation:
            "La routine se compose avec ses acquis : la scène n'est pas le lieu des premières fois.",
        },
        {
          question: "Pourquoi filmer ses exécutions de routine ?",
          options: [
            "La caméra révèle ce que l'oreille pardonne : hésitations, regards paniqués, frappes floues",
            "Pour prouver la durée de l'entraînement",
            "C'est exigé par les concours",
            "Pour mesurer le volume sonore",
          ],
          correctIndex: 0,
          explanation:
            "Quand la vidéo est montrable, la routine est prête — et devient du contenu pour ton profil.",
        },
      ],
    },
  ],
};

export default courseData;
