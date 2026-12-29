// backend/data/coursStems.js — cours « Stems & Live Remix » : mixer par
// couches (voix, batterie, basse, mélodie) et recomposer en direct.
// Contenu original DeckLab (DEC-076).

const courseData = {
  title: "Stems & Live Remix : mixer par couches",
  slug: "stems-et-live-remix",
  description:
    "Les stems séparent chaque morceau en couches — voix, batterie, basse, mélodie — que tu actives ou coupes en direct. C'est la plus grande évolution du DJing depuis le SYNC : ce cours t'apprend à t'en servir musicalement, des premiers mutes aux vrais mashups improvisés.",
  level: "advanced",
  language: "fr",
  status: "published",
  lessons: [
    // ============================================================ 1
    {
      title: "Comprendre les stems : ce qui change vraiment",
      duration: 12,
      content: `Pendant 50 ans, le DJ a mixé des morceaux ENTIERS : on pouvait égaliser, filtrer, couper — mais la voix, la basse et la batterie restaient soudées. Les stems cassent cette limite.

## Qu'est-ce qu'un stem ?

Un stem est une couche isolée d'un morceau. La séparation standard des logiciels DJ actuels :

- **Vocal** : voix principales et chœurs.
- **Drums** : batterie et percussions.
- **Bass** : la ligne de basse.
- **Melody/Instruments** : tout le reste (synthés, guitares, nappes).

Deux origines possibles : les stems OFFICIELS fournis par l'artiste (rares, qualité parfaite) et la séparation EN TEMPS RÉEL par l'IA du logiciel ou du matériel récent (universelle, qualité désormais très convaincante).

## Ce que ça permet concrètement

- Jouer l'instrumental d'un morceau dont la voix te gêne — sans chercher de version instrumentale.
- Poser la voix d'un titre sur la rythmique d'un autre : le MASHUP INSTANTANÉ.
- Faire des transitions impossibles avant : garder la basse de A pendant que la mélodie de B s'installe.
- Créer des breaks sur mesure : couper drums + bass de tout, ne garder que voix + mélodie, puis tout relâcher.

## Ce que ça ne remplace pas

Les stems ne remplacent ni le calage (deux morceaux désynchronisés restent une bouillie, stems ou pas), ni l'harmonie (une voix posée sur une instru dans la mauvaise tonalité sonne faux — le mix harmonique devient MÊME PLUS important), ni le goût. C'est un pinceau de plus, pas un peintre.

## La qualité de séparation : savoir écouter les artefacts

La séparation IA n'est pas parfaite : écoute au casque les « résidus » (la voix qui bave légèrement dans la mélodie, des aigus métalliques sur les drums isolés). Règle pratique : les artefacts s'entendent SURTOUT quand une couche joue SEULE et fort. Noyée dans un mix complet, la séparation devient indétectable.

## Exercice de la leçon

Active le mode stems sur un morceau que tu connais par cœur. Coupe chaque couche une à une, puis écoute chaque couche SEULE. Note où la séparation est propre et où elle bave : tu apprends les limites de ton outil.`,
      quiz: [
        {
          question: "Quelles sont les 4 couches standard de la séparation en stems ?",
          options: [
            "Vocal, drums, bass, mélodie/instruments",
            "Intro, couplet, refrain, outro",
            "Gauche, droite, centre, surround",
            "Graves, médiums, aigus, présence",
          ],
          correctIndex: 0,
          explanation:
            "La séparation standard isole la voix, la batterie, la basse et le reste des instruments.",
        },
        {
          question: "Dans quelle situation les artefacts de séparation s'entendent-ils le plus ?",
          options: [
            "Quand une couche isolée joue seule et fort",
            "Quand toutes les couches jouent ensemble",
            "Uniquement sur du vinyle",
            "Jamais, la séparation est parfaite",
          ],
          correctIndex: 0,
          explanation:
            "Noyés dans un mix complet, les résidus disparaissent ; en solo, ils s'exposent.",
        },
        {
          question: "Qu'est-ce que les stems NE remplacent PAS ?",
          options: [
            "Le calage, l'harmonie et le goût musical",
            "Les versions instrumentales",
            "Les mashups préparés en studio",
            "Les acapellas officiels",
          ],
          correctIndex: 0,
          explanation:
            "Les stems sont un outil de plus : tempo, tonalité et musicalité restent la responsabilité du DJ.",
        },
      ],
    },
    // ============================================================ 2
    {
      title: "Les premiers gestes : mutes propres et acapella minute",
      duration: 14,
      content: `On commence par les deux gestes fondamentaux : couper une couche PROPREMENT, et isoler une voix utilisable.

## Le mute musical : sur la phrase, pas au hasard

Couper les drums au milieu d'un couplet = accident audible. Couper les drums sur le PREMIER temps d'une phrase de 8 ou 16 = intention musicale. Tout le langage des stems repose sur la structure que tu connais déjà : les phrases, les multiples de 8.

Les coupes qui sonnent toujours bien :
- **Drums OFF sur le dernier 4 d'une phrase** → mini-break improvisé, puis drums ON sur le temps fort suivant : la piste décolle.
- **Vocal OFF pendant que tu parles au micro** (ou pour écarter un refrain trop entendu).
- **Bass OFF 8 temps avant une transition** : la place est libre pour la basse du morceau entrant.

## L'instrumental et l'acapella minute

- **Instrumental instantané** : Vocal OFF. Usage : poser TA voix au micro, laisser respirer un morceau trop chanté, préparer l'arrivée d'une autre voix.
- **Acapella instantané** : tout OFF sauf Vocal. ATTENTION : c'est la configuration qui expose le plus les artefacts. Deux parades : garde un soupçon de mélodie d'origine sous la voix (80 % d'acapella suffit à l'effet), ou ne l'utilise que sur quelques phrases, pas des minutes.

## Le dosage : les stems sont des faders, pas des interrupteurs

Sur la plupart des systèmes, chaque couche a un NIVEAU, pas juste on/off. Baisser les drums de 50 % pendant 8 temps crée une respiration subtile ; les couper net crée un événement. Les deux sont utiles — choisis, ne subis pas.

## Exercice de la leçon

Sur un morceau en lecture : 10 coupes de drums en respectant les phrases (OFF sur un premier temps, ON sur un temps fort). Puis 5 passages en « acapella minute » de 4 temps chacun. Enregistre, réécoute : chaque coupe tombait-elle sur la structure ?`,
      quiz: [
        {
          question: "Quand couper une couche pour que le geste sonne musical ?",
          options: [
            "Sur le premier temps d'une phrase (multiples de 8)",
            "N'importe quand, les stems pardonnent tout",
            "Uniquement pendant les drops",
            "Au milieu d'un mot du vocal",
          ],
          correctIndex: 0,
          explanation:
            "Le langage des stems repose sur le phrasé : les coupes alignées sur la structure sonnent voulues.",
        },
        {
          question: "Comment limiter les artefacts d'un acapella isolé par IA ?",
          options: [
            "Garder un soupçon de mélodie d'origine sous la voix, ou limiter la durée d'exposition",
            "Monter le volume de la voix",
            "Ajouter de la reverb",
            "Doubler le tempo",
          ],
          correctIndex: 0,
          explanation:
            "Un lit discret de mélodie masque les résidus tout en conservant l'effet acapella.",
        },
        {
          question: "Pourquoi penser les stems comme des faders plutôt que des interrupteurs ?",
          options: [
            "Le dosage partiel (ex. drums à -50 %) crée des respirations subtiles impossibles en on/off",
            "Les interrupteurs usent le matériel",
            "Les faders sont plus rapides",
            "C'est purement esthétique",
          ],
          correctIndex: 0,
          explanation:
            "Entre « plein » et « coupé », tout un monde de nuances : le niveau par couche est un vrai réglage musical.",
        },
      ],
    },
    // ============================================================ 3
    {
      title: "Transitions par échange de couches",
      duration: 16,
      content: `Voici la révolution silencieuse des stems : des transitions où les morceaux S'ÉCHANGENT leurs organes au lieu de se superposer.

## Le problème classique, la solution stems

Transition traditionnelle : pendant 16-32 temps, DEUX morceaux entiers cohabitent, et tu jongles aux EQ pour éviter les collisions (deux kicks, deux basses, deux voix). Avec les stems, tu ne fais plus cohabiter deux morceaux : tu construis UN morceau hybride à partir des deux.

## La transition « échange standard » (à maîtriser d'abord)

A joue plein. B est calé, prêt, TOUTES COUCHES COUPÉES sauf drums.
1. **Temps 1-16** : drums de B entrent à plein (deux batteries calées cohabitent très bien — c'est la superposition la plus sûre).
2. **Temps 17-32** : bass de A OFF, bass de B ON. La fondation a changé de main — le public ne le sait pas encore.
3. **Temps 33-48** : mélodie de A OFF progressivement, mélodie de B ON. Le paysage harmonique bascule.
4. **Temps 49+** : vocal de A OFF (ou echo out), vocal de B ON. La bascule est complète — il ne reste RIEN de A, et il n'y a jamais eu de moment confus.

À aucun instant deux basses ou deux voix ne se sont battues. C'est la version chirurgicale de la bascule d'EQ — et ça s'entend.

## Les variantes expressives

- **La fausse continuité** : garde le VOCAL de A sur tout l'instrumental de B pendant 16 temps avant de le lâcher — le public croit à un remix officiel.
- **L'échange de batteries** : drums de B remplacent drums de A dès le début (tout le reste encore A) : le groove change de caractère sous un morceau identique. Très fort pour passer house → techno sans changer d'ambiance mélodique.
- **Le pont acapella** : A se termine en acapella seul (tout OFF sauf vocal), B démarre dessous en instrumental — la voix fait le pont entre deux mondes.

## La règle d'or harmonique

Dès que des couches MÉLODIQUES de deux morceaux cohabitent (mélodie A + bass B, vocal A + mélodie B…), la compatibilité harmonique devient OBLIGATOIRE : tonalités identiques ou voisines sur la roue Camelot. Drums seuls = liberté totale ; couches toniques = discipline Camelot.

## Exercice de la leçon

Travaille l'échange standard (drums → bass → mélodie → vocal) sur deux morceaux compatibles harmoniquement, au même BPM. D'abord lentement avec pauses, puis en continu sur 64 temps. C'est la transition la plus importante du cours : elle doit devenir un automatisme.`,
      quiz: [
        {
          question: "Dans l'échange standard, quelle couche de B entre en premier et pourquoi ?",
          options: [
            "Les drums — deux batteries calées cohabitent sans conflit",
            "Le vocal — c'est le plus spectaculaire",
            "La bass — pour marquer le changement",
            "Toutes en même temps",
          ],
          correctIndex: 0,
          explanation:
            "La superposition de deux rythmiques calées est la plus sûre : elle lance l'échange sans collision.",
        },
        {
          question: "Quand la compatibilité Camelot devient-elle obligatoire en stems ?",
          options: [
            "Dès que des couches mélodiques ou toniques de deux morceaux cohabitent",
            "Uniquement pour les drums",
            "Jamais, les stems neutralisent l'harmonie",
            "Seulement au-dessus de 128 BPM",
          ],
          correctIndex: 0,
          explanation:
            "Drums seuls : liberté. Mélodie, bass ou vocal croisés : les tonalités doivent s'accorder.",
        },
        {
          question: "Qu'est-ce que la « fausse continuité » ?",
          options: [
            "Garder le vocal de A sur l'instrumental de B — le public croit à un remix officiel",
            "Jouer deux fois le même morceau",
            "Masquer une erreur de calage",
            "Un enchaînement sans transition",
          ],
          correctIndex: 0,
          explanation:
            "Le vocal familier posé sur une nouvelle instru est l'illusion la plus efficace du mix par stems.",
        },
      ],
    },
    // ============================================================ 4
    {
      title: "Le mashup improvisé : voix de A, corps de B",
      duration: 15,
      content: `Le Graal des stems : créer en direct ce qui demandait des heures de studio. Mais un mashup improvisé réussi obéit à des règles précises — les voici.

## Les trois conditions d'un mashup qui fonctionne

1. **Tempos compatibles** : idéalement à moins de 6-8 % d'écart (au-delà, la voix time-stretchée se dénature — le fameux effet « chipmunk » ou voix traînante).
2. **Tonalités compatibles** : même case Camelot, case adjacente, ou relative majeure/mineure. Pour les voix c'est encore plus sensible que pour les mélodies : une voix hors tonalité sonne IMMÉDIATEMENT fausse pour tout le monde, même les non-musiciens.
3. **Compatibilité d'ÉNERGIE et d'univers** : une voix pop solaire sur une techno sombre peut être géniale (contraste voulu) ou ridicule (collision accidentelle). La différence ? L'intention et le contexte de soirée.

## La méthode pas à pas

1. **Prépare le terrain** : B (l'instrumental d'accueil) joue, calé. Repère mentalement sa structure : où sont ses phrases, son break.
2. **Lance la voix de A sur une entrée de phrase de B** : vocal de A seul (autres couches OFF), depuis un cue posé au début d'une phrase vocale.
3. **Ajuste le niveau** : la voix doit s'asseoir SUR l'instru, pas flotter au-dessus ni s'y noyer. C'est un réglage de fader fin — fais-le dans les 2 premières secondes.
4. **Gère la sortie** : une voix de 16 temps qui se termine proprement > un couplet entier qui finit par se désynchroniser du phrasé. Commence court.

## L'arme secrète : la banque d'acapellas balisés

Les mashups improvisés se préparent (paradoxe assumé) : constitue une crate \`Acapellas & Voix\` avec, pour chaque titre : la tonalité, le BPM d'origine, et des cues posés au début de CHAQUE phrase vocale (couplet 1, refrain, pont). En soirée, « quelle voix irait sur cette instru ? » devient une recherche de 10 secondes : filtre par tonalité compatible, BPM proche, et lance depuis le cue du refrain.

## Savoir renoncer

Tous les essais ne marchent pas. Si après 4 temps la greffe sonne fausse : vocal OFF, et le morceau B continue comme si de rien n'était — c'est l'immense avantage du mashup par stems sur le mashup préparé : l'échec est INVISIBLE si tu sors vite et proprement.

## Exercice de la leçon

Choisis 5 morceaux à voix forte, pose des cues au début de chaque phrase vocale et note tonalité + BPM. Puis fais 3 essais de greffe sur des instrumentaux compatibles. Garde la meilleure : tu viens de créer ton premier mashup signature.`,
      quiz: [
        {
          question: "Quel écart de tempo maximum pour greffer une voix sans la dénaturer ?",
          options: [
            "Environ 6-8 % — au-delà le time-stretch s'entend",
            "50 % sans problème",
            "0 % strictement",
            "Le tempo n'affecte pas la voix",
          ],
          correctIndex: 0,
          explanation:
            "Au-delà de ~8 %, la voix étirée ou compressée prend un timbre artificiel immédiatement audible.",
        },
        {
          question: "Pourquoi la tonalité est-elle encore plus critique pour une voix que pour une mélodie ?",
          options: [
            "Une voix hors tonalité sonne fausse pour TOUT le monde, même les non-musiciens",
            "Les voix n'ont pas de tonalité",
            "Les logiciels refusent les voix hors tonalité",
            "C'est une convention de studio",
          ],
          correctIndex: 0,
          explanation:
            "L'oreille humaine est câblée pour la voix : la moindre dissonance vocale est perçue instantanément.",
        },
        {
          question: "Quel est l'avantage décisif du mashup par stems sur le mashup préparé ?",
          options: [
            "L'échec est invisible : vocal OFF et le morceau continue normalement",
            "Il sonne toujours mieux",
            "Il ne demande aucune préparation",
            "Il fonctionne sans calage",
          ],
          correctIndex: 0,
          explanation:
            "La sortie propre en un geste permet d'oser des tentatives qu'un mashup figé interdirait.",
        },
      ],
    },
    // ============================================================ 5
    {
      title: "Breaks et montées sur mesure",
      duration: 14,
      content: `Avant les stems, tu subissais la structure du morceau : SON break, SA montée, SON drop. Maintenant, tu les crées où TU veux. C'est le pouvoir le plus sous-estimé du mix par couches.

## Le break improvisé

N'importe quel passage devient un break : coupe DRUMS + BASS d'un geste (sur un premier temps de phrase), il reste mélodie + voix = un break aérien que le morceau original n'a jamais eu. Relâche tout sur le temps fort 8 ou 16 temps plus tard : drop sur mesure.

Usages tactiques :
- Le morceau n'a pas de break avant 4 minutes, mais la piste a besoin d'une respiration MAINTENANT.
- Créer un moment calme pour une annonce micro, puis relancer avec impact.
- Raccourcir un break original trop long : relâche les drums avant la fin prévue.

## La montée reconstruite

La recette d'une montée par couches (16 temps) :
1. Temps 1-8 : BASS OFF. L'énergie se suspend, le manque s'installe.
2. Temps 9-12 : un roll ou un echo sur ce qui reste (leçons du cours Effets).
3. Temps 13-16 : DRUMS OFF aussi — il ne reste qu'une voix ou une nappe en l'air.
4. Temps 17 : TOUT ON d'un geste. L'impact est démultiplié par le manque que TU as construit.

## Le layering de drops (niveau expert)

Pendant le drop de A, superpose UNIQUEMENT les drums de B (calés, évidemment) : le drop devient plus massif que l'original. Ou l'inverse : au moment du drop de A, bascule instantanément sur le drop de B COMPLET — le public attendait un drop, il en reçoit un autre : effet de surprise maximal (à réserver aux moments de folie, et à répéter en amont).

## L'économie du spectaculaire (rappel transversal)

Tout ce cours te donne des super-pouvoirs — et la leçon du cours Effets s'applique au carré : un break sur mesure par-ci, une greffe vocale par-là. Un set ENTIER en déconstruction permanente épuise la piste : le public danse sur des morceaux, pas sur une démonstration.

## Exercice de la leçon

Sur un morceau SANS break marqué : crée un break (drums+bass OFF 16 temps) puis une montée reconstruite complète, et un drop relâché au temps fort. Trois répétitions sur trois morceaux différents : la structure doit obéir à TA volonté, plus l'inverse.`,
      quiz: [
        {
          question: "Comment créer un break là où le morceau n'en a pas ?",
          options: [
            "Couper drums + bass sur un premier temps de phrase, relâcher 8-16 temps plus tard",
            "Baisser le volume général",
            "Passer en reverse",
            "Doubler le tempo",
          ],
          correctIndex: 0,
          explanation:
            "Sans rythmique ni fondation, mélodie et voix forment un break aérien — le drop est à ta main.",
        },
        {
          question: "Dans la montée reconstruite, pourquoi couper la BASS en premier ?",
          options: [
            "La suspension de la fondation installe le manque qui rendra le retour percutant",
            "La bass est la couche la plus fragile",
            "Pour économiser le limiteur",
            "Parce que les drums ne peuvent pas être coupés",
          ],
          correctIndex: 0,
          explanation:
            "La montée est une construction du manque : on retire la fondation, puis le rythme, puis tout revient.",
        },
        {
          question: "Pourquoi ne pas déconstruire les morceaux en permanence ?",
          options: [
            "Le public danse sur des morceaux, pas sur une démonstration — l'impact vient du contraste",
            "Le matériel surchauffe",
            "Les stems s'usent à l'usage",
            "C'est interdit en club",
          ],
          correctIndex: 0,
          explanation:
            "Comme pour les effets : la rareté des interventions fait leur puissance.",
        },
      ],
    },
    // ============================================================ 6
    {
      title: "Stems + effets + EQ : l'architecture complète",
      duration: 14,
      content: `Les stems ne remplacent pas tes outils historiques — ils s'y empilent. Cette leçon organise la hiérarchie pour que tout coexiste sans chaos.

## Qui fait quoi : la hiérarchie des outils

- **Les stems décident QUELS instruments jouent.** (Composition)
- **Les EQ décident combien de place chaque morceau occupe dans le spectre.** (Mixage)
- **Les effets décident de la texture et des événements.** (Production)
- **Les faders décident des niveaux globaux.** (La loi)

Exemple d'empilement sain : vocal de A greffé sur B (stems) + un soupçon de coupe des médiums de B pour lui laisser la place (EQ) + un écho sur la dernière rime pour la sortie (effet). Chaque étage fait SON travail.

## L'EQ par couche : moins nécessaire, toujours utile

Avec les stems, le gros du travail d'espace que faisaient les EQ (éviter deux basses…) se fait en coupant les couches. Mais l'EQ garde deux rôles :
1. **Sculpter une greffe** : une voix isolée garde parfois trop de bas-médiums — un petit coup d'EQ la fait s'asseoir dans l'instru d'accueil.
2. **Le geste rapide reste le geste rapide** : tuer les graves au fader d'EQ reste plus rapide que chercher la couche bass. En urgence, l'EQ gagne.

## Les effets PAR couche (quand le matériel le permet)

Certains systèmes appliquent un effet à UNE couche : reverb sur le vocal seul (la voix plane, l'instru reste sec — son de production professionnelle), delay sur la mélodie seule, filtre sur les drums seuls. C'est le niveau de contrôle d'un studio — explore ce que TON matériel permet, la différence entre « effet global » et « effet par couche » est énorme.

## La charge mentale : simplifie ton poste

4 couches × 2 decks + EQ + effets = beaucoup de boutons. Les pros du stems-mixing simplifient : des RACCOURCIS pour les gestes fréquents (un pad = « tout couper sauf vocal »), des routines répétées, et un principe : UN SEUL geste complexe à la fois. Si tu gères une greffe vocale, la transition d'après reste simple.

## Exercice de la leçon

Rejoue l'échange standard de la leçon 3, en ajoutant : un EQ léger pour asseoir chaque couche entrante, et UN effet par couche si ton matériel le permet (sinon un effet global discret). Un seul passage parfait vaut mieux que dix brouillons.`,
      quiz: [
        {
          question: "Dans la hiérarchie des outils, quel est le rôle des stems ?",
          options: [
            "Décider quels instruments jouent (la composition)",
            "Régler le volume général",
            "Remplacer les faders",
            "Choisir le BPM",
          ],
          correctIndex: 0,
          explanation:
            "Stems = composition, EQ = espace spectral, effets = texture, faders = niveaux : chaque étage a son travail.",
        },
        {
          question: "Pourquoi l'EQ reste-t-il utile à l'ère des stems ?",
          options: [
            "Pour sculpter les greffes et pour les gestes d'urgence, plus rapides qu'une recherche de couche",
            "Il ne sert plus à rien",
            "Uniquement pour la lampe du vumètre",
            "Pour accorder les tonalités",
          ],
          correctIndex: 0,
          explanation:
            "Asseoir une voix greffée et tuer des graves en urgence restent des travaux d'EQ.",
        },
        {
          question: "Quel principe limite la charge mentale en mix par stems ?",
          options: [
            "Un seul geste complexe à la fois, le reste reste simple",
            "Utiliser les 8 couches en permanence",
            "Désactiver les EQ",
            "Jouer plus lentement",
          ],
          correctIndex: 0,
          explanation:
            "Greffes et déconstructions se succèdent — elles ne s'empilent pas. La simplicité encadre la virtuosité.",
        },
      ],
    },
    // ============================================================ 7
    {
      title: "Préparer sa bibliothèque pour le mix par stems",
      duration: 13,
      content: `Le mix par stems improvise d'autant mieux que la bibliothèque est préparée pour. Cette leçon adapte ta préparation (cours « Préparer sa musique ») au monde des couches.

## Les nouveaux tags indispensables

Ajoute à ton rituel de préparation, dans le champ commentaire (ou tes tags perso) :

- **La tonalité** devient non négociable sur TOUTE la bibliothèque : les greffes vocales l'exigent (analyse automatique + oreille pour les cas douteux).
- **« VOX » / « INSTRU »** : marque les morceaux à voix FORTE et identifiable (candidats donneurs de vocal) et les instrumentaux accueillants (candidats receveurs). En soirée, tu filtres en 2 secondes.
- **La qualité de séparation** : certains morceaux se séparent mal (productions très compressées, voix noyées d'effets). Après test, note « stems OK » ou « stems KO » — ça t'évitera la mauvaise surprise en live.

## Les cues orientés stems

Complète ton système A/B/C/D avec des cues VOCAUX : un cue au début de chaque phrase vocale forte (couplet, refrain, pont), nommés ou colorés distinctement. C'est la condition du mashup en 10 secondes de la leçon 4.

## La crate « Lab »

Crée une crate \`Stems Lab\` : les paires qui FONCTIONNENT (voix de X sur instru de Y — note-les !), les greffes à tester, les découvertes de sessions d'entraînement. Un mashup improvisé découvert chez toi devient une arme préparée en soirée — c'est exactement la boucle préparation → improvisation du cours Préparation.

## Entraînement : la session « contraintes »

Pour progresser vite, impose-toi des sessions à contrainte :
- Session « une seule couche » : toute la session, chaque morceau n'entre QUE par une couche (drums d'abord, ou vocal d'abord).
- Session « zéro fader » : les transitions se font UNIQUEMENT par échange de couches, faders fixes.
- Session « mashup chrono » : 10 greffes vocales en 30 minutes, réussies ou pas — le volume de tentatives éduque l'instinct.

## Exercice de la leçon

Passe 20 morceaux de ta bibliothèque au crible stems : tag VOX/INSTRU, test de séparation (OK/KO), cues vocaux posés sur les 5 meilleurs donneurs. Puis une session « mashup chrono » de 30 minutes. Note les 2 meilleures paires dans ta crate Lab.`,
      quiz: [
        {
          question: "Pourquoi la tonalité devient-elle non négociable sur toute la bibliothèque ?",
          options: [
            "Les greffes vocales exigent la compatibilité harmonique en quelques secondes",
            "Les stems ne fonctionnent qu'en Do majeur",
            "C'est une obligation des logiciels",
            "Pour trier par ordre alphabétique",
          ],
          correctIndex: 0,
          explanation:
            "Sans tonalité fiable sur chaque titre, impossible de trouver une greffe compatible en live.",
        },
        {
          question: "À quoi sert le tag « stems KO » ?",
          options: [
            "À savoir AVANT la soirée qu'un morceau se sépare mal",
            "À supprimer le morceau",
            "À désactiver le SYNC",
            "À signaler un doublon",
          ],
          correctIndex: 0,
          explanation:
            "Les productions très compressées se séparent mal : mieux vaut le découvrir chez soi qu'en live.",
        },
        {
          question: "Quel est l'intérêt des sessions d'entraînement « à contrainte » ?",
          options: [
            "La contrainte force des réflexes qu'on n'explorerait jamais en session libre",
            "Elles sont plus courtes",
            "Elles ne nécessitent pas de matériel",
            "Elles remplacent les soirées",
          ],
          correctIndex: 0,
          explanation:
            "« Zéro fader » ou « une seule couche » développent l'instinct du mix par couches à vitesse accélérée.",
        },
      ],
    },
    // ============================================================ 8
    {
      title: "Le live remix complet : ta performance signature",
      duration: 16,
      content: `Dernière leçon : assembler mutes, échanges, greffes, breaks sur mesure et effets en UNE séquence de live remix — ta signature de performance.

## Qu'est-ce qu'un « live remix » au juste ?

Entre le DJ set classique (enchaîner des morceaux) et le live d'artiste (jouer sa propre musique), le live remix RECOMPOSE la musique des autres en direct : structures modifiées, couches échangées, voix greffées — le public reconnaît les morceaux ET entend quelque chose d'unique. C'est la promesse des stems tenue jusqu'au bout.

## Construire une séquence signature (10 minutes)

La méthode pour créer TA séquence :

1. **Choisis 3-4 morceaux compatibles** (tempo proche, tonalités alignées Camelot, univers cohérent) dont un à voix forte.
2. **Écris le scénario en couches** sur papier : qui donne les drums, qui donne la bass, où la voix de X rencontre l'instru de Y, où tombe le break sur mesure, où est le moment de bascule spectaculaire.
3. **Répète chaque jonction isolément** (comme une routine de scratch : geste par geste), puis la séquence entière.
4. **Prévois les sorties de secours** : à chaque étape, UN geste qui ramène à un morceau entier propre si quelque chose déraille.

Dix minutes de live remix préparé au cœur d'un set de 2 h : c'est le moment dont la soirée se souviendra — le reste du set peut (doit) rester du beau DJing classique.

## En soirée : lire la piste avant de dégainer

Le live remix est exigeant pour le public aussi : il demande de l'attention. Les moments qui marchent : le peak assumé (la piste est chaude, elle te suit partout), un passage attendu de TA signature (si les gens viennent pour toi). Les moments qui ratent : le warm-up (personne n'est prêt), une piste fatiguée en fin de nuit (elle veut des tubes, pas de la déconstruction).

## La suite de ta progression

- Le cours **Mashup** pour pousser l'écriture de mashups préparés.
- Le cours **Finger Drumming & Performance Pads** pour ajouter le jeu rythmique AU-DESSUS de tes stems.
- Et l'AI Set Builder de DeckLab pour trouver des paires harmoniquement compatibles dans ta bibliothèque.

## Exercice final

Construis et enregistre TA séquence signature de 10 minutes (3-4 morceaux, scénario écrit, répété, filmé ou enregistré). Réécoute-la une semaine plus tard : si tu entends un remix et non un exercice, ce cours est validé. Partage-la sur la communauté DeckLab — les meilleures séquences inspirent tout le monde.`,
      quiz: [
        {
          question: "Qu'est-ce qui distingue le live remix du DJ set classique ?",
          options: [
            "Il recompose la musique en direct : structures modifiées, couches échangées, voix greffées",
            "Il n'utilise que ses propres productions",
            "Il est entièrement improvisé sans préparation",
            "Il se joue sans public",
          ],
          correctIndex: 0,
          explanation:
            "Le public reconnaît les morceaux ET entend une version unique — c'est la promesse des stems.",
        },
        {
          question: "Que doit prévoir chaque étape d'une séquence signature ?",
          options: [
            "Une sortie de secours : un geste qui ramène à un morceau entier propre",
            "Un effet flanger",
            "Un changement de tempo",
            "Une pause micro",
          ],
          correctIndex: 0,
          explanation:
            "La sortie de secours rend la prise de risque sereine : l'échec redevient invisible.",
        },
        {
          question: "Quel est le meilleur moment de soirée pour un live remix exigeant ?",
          options: [
            "Le peak, quand la piste est chaude et suit le DJ partout",
            "Le tout début du warm-up",
            "Pendant la fermeture des portes",
            "N'importe quand, le public s'adapte",
          ],
          correctIndex: 0,
          explanation:
            "La déconstruction demande l'attention du public : elle brille au sommet de la soirée, pas en périphérie.",
        },
      ],
    },
  ],
};

export default courseData;
