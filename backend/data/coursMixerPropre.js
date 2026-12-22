// backend/data/coursMixerPropre.js — cours « Mixer propre » : gain staging,
// égalisation, bass swap, filtres et niveaux. Contenu original DeckLab (DEC-036).

const courseData = {
  title: "Mixer propre : gain, EQ et niveaux maîtrisés",
  slug: "mixer-propre-gain-eq",
  description:
    "Le son d'abord : régler ses gains comme un pro, sculpter les fréquences avec l'égaliseur 3 bandes, réussir le bass swap, utiliser les filtres avec goût et sortir un signal propre qui ne sature jamais — la différence qui s'entend immédiatement entre un amateur et un DJ soigné.",
  level: "beginner",
  language: "fr",
  status: "published",
  lessons: [
    // ============================================================ 1
    {
      title: "Le gain staging : la fondation de tout mix propre",
      duration: 15,
      content: `Avant les effets, avant les transitions de génie : des NIVEAUX justes. 90 % des mixes « sales » de débutants sont d'abord des problèmes de gain.

## Gain (TRIM) vs fader : deux rôles différents

- **Le gain (TRIM)**, en haut de chaque voie : il règle le niveau d'ENTRÉE du morceau dans la table. Son but : que tous les morceaux arrivent au MÊME niveau de référence, quelle que soit leur production d'origine.
- **Le fader de voie** : il dose ce que le public entend, PENDANT le mix. C'est l'outil de la transition.

Règle simple : **le gain compense le morceau, le fader joue la transition.** Si tu « mixes » au gain, tu n'as plus de référence ; si tu compenses au fader, tes transitions partent de positions imprévisibles.

## La procédure de réglage

1. Morceau pré-écouté au casque, fader de voie baissé.
2. Observe le vumètre DE LA VOIE (pas le master) sur un passage FORT du morceau (drop/refrain, pas l'intro).
3. Ajuste le TRIM pour que les crêtes touchent le haut du vert / début du jaune — jamais le rouge.
4. Compare au casque avec le morceau en cours : même sensation de volume ? Parfait.

## Pourquoi viser le haut du vert (et pas le rouge)

Le rouge indique l'écrêtage : le signal est coupé net, le son devient dur et fatigant — et au fil des étages (voie → master → ampli), les dégâts s'additionnent. La « réserve » entre ton niveau et le rouge s'appelle la **marge (headroom)** : c'est elle qui absorbe les moments où deux morceaux jouent ensemble.

## Le piège du « loudness »

Un morceau masterisé très fort SEMBLE meilleur à volume égal — c'est un biais psychoacoustique. Ne juge jamais deux morceaux sans avoir égalisé leurs gains : tu confondrais « plus fort » avec « mieux ».

## Exercice de la leçon

Prends 10 morceaux d'époques variées (un titre des années 90, des récents…). Règle le gain de chacun à la procédure ci-dessus et note la position du TRIM. Constate : elle change à chaque morceau. C'est exactement pour ça que le réflexe gain doit devenir automatique.`,
      quiz: [
        {
          question: "Quelle est la différence fondamentale entre gain (TRIM) et fader de voie ?",
          options: [
            "Le gain égalise le niveau d'entrée des morceaux, le fader joue la transition",
            "Ce sont deux noms du même réglage",
            "Le gain sert uniquement au micro",
            "Le fader règle les aigus",
          ],
          correctIndex: 0,
          explanation:
            "Le gain amène chaque morceau au même niveau de référence ; le fader dose ce que le public entend pendant le mix.",
        },
        {
          question: "Sur quel passage du morceau règle-t-on le gain ?",
          options: [
            "Sur un passage fort (drop/refrain), crêtes en haut du vert",
            "Sur l'intro silencieuse",
            "Sur n'importe quel passage, au hasard",
            "Pendant la transition, en salle",
          ],
          correctIndex: 0,
          explanation:
            "Régler sur l'intro sous-estime le niveau : au drop, la voie partirait dans le rouge.",
        },
        {
          question: "Qu'est-ce que la marge (headroom) ?",
          options: [
            "La réserve entre ton niveau de travail et la zone rouge, qui absorbe les cumuls",
            "Le volume maximum des enceintes",
            "Un effet de réverbération",
            "L'espace entre les deux decks",
          ],
          correctIndex: 0,
          explanation:
            "Quand deux morceaux jouent ensemble, les niveaux s'additionnent : la marge évite que ce cumul écrête.",
        },
      ],
    },
    // ============================================================ 2
    {
      title: "L'égaliseur 3 bandes : sculpter, pas décorer",
      duration: 16,
      content: `Chaque voie offre trois boutons d'égalisation : LOW (graves), MID (médiums), HIGH (aigus). C'est l'outil de mix le plus puissant de la table — à condition de savoir ce qui vit dans chaque bande.

## Qui habite où ?

- **LOW (graves)** : le kick et la basse — le « poids » et l'énergie physique du morceau. C'est la bande la plus critique en mix.
- **MID (médiums)** : les voix, la plupart des mélodies, les snares — le « corps » et l'intelligibilité. L'oreille humaine y est la plus sensible.
- **HIGH (aigus)** : hi-hats, cymbales, brillance et air.

Mets un morceau et joue 30 secondes avec chaque bouton, un par un, de -∞ à +2 : rien ne remplace cette écoute pour cartographier les bandes.

## La règle d'or : soustraire plutôt qu'ajouter

Les EQ de DJ coupent très bien et boostent très mal. Pousser une bande à +4 ajoute vite de la dureté et mange ta marge (leçon 1). Le réflexe professionnel : si les voix du morceau A gênent celles du B, on BAISSE les mids de l'un plutôt que de booster ceux de l'autre.

- Position neutre : midi (12 h).
- Zone de travail courante : entre -∞ (kill) et midi.
- Boost : exceptionnel, léger (+1 à +2 max), temporaire.

## Pourquoi deux morceaux « se battent »

Quand A et B jouent ensemble, leurs contenus occupent les MÊMES bandes : deux kicks + deux basses = boue sonore ; deux voix = cacophonie. Mixer aux EQ, c'est **répartir temporairement le spectre** : pendant le chevauchement, chacun garde les bandes où il est roi, et cède les autres.

Exemple type pendant une transition : A garde ses mids/highs (la voix finit sa phrase), B apporte déjà ses lows (sa basse installe la suite). Puis échange progressif.

## Exercice de la leçon

Lance deux morceaux calés, faders ouverts (chez toi !). Écoute la boue. Puis : coupe les lows de A, les mids de B, laisse les highs des deux. Écoute l'espace apparaître. Change la répartition toutes les 8 mesures. Tu es en train d'apprendre à « ranger » deux morceaux dans un seul spectre.`,
      quiz: [
        {
          question: "Que contient principalement la bande LOW ?",
          options: [
            "Le kick et la basse — le poids physique du morceau",
            "Les voix",
            "Les hi-hats et cymbales",
            "Les effets de réverbération",
          ],
          correctIndex: 0,
          explanation:
            "Les graves portent l'énergie physique : c'est la bande la plus décisive pendant une transition.",
        },
        {
          question: "Quelle est la règle d'or de l'égalisation en mix DJ ?",
          options: [
            "Soustraire (couper) plutôt qu'ajouter (booster)",
            "Tout booster pour plus d'énergie",
            "Ne jamais toucher les EQ",
            "Couper uniquement les aigus",
          ],
          correctIndex: 0,
          explanation:
            "Couper libère de l'espace sans manger la marge ; booster durcit le son et rapproche la saturation.",
        },
        {
          question: "Pourquoi deux morceaux joués ensemble sonnent-ils « boueux » ?",
          options: [
            "Leurs contenus occupent les mêmes bandes de fréquences et s'additionnent",
            "Parce que les BPM sont différents",
            "À cause du crossfader",
            "C'est impossible, ça sonne toujours bien",
          ],
          correctIndex: 0,
          explanation:
            "Deux kicks, deux basses, deux voix dans les mêmes bandes = masquage et bouillie : l'EQ répartit le spectre.",
        },
      ],
    },
    // ============================================================ 3
    {
      title: "Le bass swap : la technique reine de la transition",
      duration: 18,
      content: `S'il existe UNE technique d'EQ à maîtriser absolument, c'est l'échange de basses — le **bass swap**. Elle résout le plus gros problème du chevauchement : deux kicks et deux basses qui s'additionnent.

## Le principe

Pendant qu'un morceau entre et que l'autre sort, **un seul des deux possède les graves à la fois**. L'énergie « bascule » de l'ancien vers le nouveau en un geste, net et physique.

## La chorégraphie complète

Situation : A joue en salle, B est calé, prêt, fader de B déjà ouvert mais **lows de B coupés** (à -∞).

1. **Entrée de B** (début de phrase) : B joue SANS ses graves — il apporte ses hi-hats, ses mélodies, sa voix… il « flotte » au-dessus de A sans alourdir le bas du spectre.
2. **Montée** (8 à 16 temps) : les deux cohabitent proprement, chacun son espace. Ajuste les mids si les voix se battent.
3. **LE swap** (début de phrase suivant, le moment clé) : d'un même mouvement, **coupe les lows de A et ouvre ceux de B**. Un geste franc, en un ou deux temps. L'énergie change de camp — le public le SENT physiquement sans comprendre pourquoi.
4. **Sortie de A** : A, désormais sans graves, s'efface en douceur au fader (8-16 temps). Referme ses EQ pour le prochain usage.

## Les détails qui changent tout

- **Le timing du swap** : sur un temps fort de début de phrase. Un swap au milieu de nulle part s'entend comme une erreur.
- **Franc, pas timide** : un swap étalé sur 16 temps laisse cohabiter deux basses à moitié — exactement ce qu'on voulait éviter. Une à deux secondes, pas plus.
- **Préparer les lows coupés AVANT d'ouvrir le fader de B** : l'oubli classique qui fait trembler les murs au moment où B entre.

## Variante douce

Dans les styles planants (deep house, ambient), on peut croiser les lows progressivement sur 4 temps au lieu d'un swap sec. L'important reste : jamais deux basses pleines en même temps.

## Exercice de la leçon

Sur ton couple de morceaux d'entraînement : 10 transitions complètes avec bass swap, en soignant UNIQUEMENT le timing du swap (tant pis pour le reste). Enregistre, réécoute : le swap doit tomber pile sur le « 1 » et être inaudible en tant que geste — on ne doit entendre QUE le changement d'énergie.`,
      quiz: [
        {
          question: "Quel problème le bass swap résout-il ?",
          options: [
            "L'addition de deux kicks/basses pendant le chevauchement",
            "La différence de BPM entre deux morceaux",
            "Le volume trop faible du master",
            "Le choix du prochain morceau",
          ],
          correctIndex: 0,
          explanation:
            "Un seul morceau possède les graves à la fois : le bas du spectre reste propre pendant toute la transition.",
        },
        {
          question: "Dans quel état entre le morceau B au début de la transition ?",
          options: [
            "Fader ouvert mais graves coupés (lows à -∞)",
            "Tout à fond, EQ à midi",
            "Fader fermé et graves boostés",
            "Uniquement ses graves, sans aigus",
          ],
          correctIndex: 0,
          explanation:
            "B « flotte » d'abord avec ses mids/highs au-dessus de A ; ses graves n'arrivent qu'au moment du swap.",
        },
        {
          question: "Comment doit être exécuté le swap lui-même ?",
          options: [
            "Franc (1-2 secondes), sur un temps fort de début de phrase",
            "Étalé sur 32 temps pour la douceur",
            "Au hasard, quand on y pense",
            "Uniquement avec le crossfader",
          ],
          correctIndex: 0,
          explanation:
            "Un swap net au bon moment s'entend comme un changement d'énergie, pas comme un geste technique.",
        },
      ],
    },
    // ============================================================ 4
    {
      title: "Les filtres : l'outil moderne, avec goût",
      duration: 14,
      content: `Le filtre (bouton CFX/FILTER sur la plupart des tables et contrôleurs) est devenu l'outil signature du mix moderne. Bien utilisé, il est magique ; trop utilisé, il devient un tic insupportable.

## Comprendre le bouton unique

- **Au centre** : aucun effet.
- **Vers la gauche (low-pass)** : on ne garde que les graves — le morceau devient sourd, étouffé, « sous l'eau ».
- **Vers la droite (high-pass)** : on retire progressivement les graves — le morceau devient fin, léger, « lointain ».

## Les usages qui marchent

1. **Sortie de morceau élégante** : au lieu de simplement baisser le fader de A, tourne doucement son filtre vers la droite (high-pass) pendant la sortie : A s'allège, s'éloigne, laisse toute la place à B. Très naturel combiné au bass swap.
2. **Tension avant un drop** : high-pass progressif sur 8-16 temps pendant la montée, puis retour au centre PILE sur le drop — l'impact est décuplé par le manque créé.
3. **Respiration en milieu de morceau** : sur un long passage répétitif, une courbe lente de filtre crée du mouvement sans changer de morceau.

## Les règles de sobriété

- **La résonance** (si réglable) : modérée. Une résonance forte siffle et perce les oreilles.
- **Un filtre à la fois** : filtrer les deux morceaux simultanément vide complètement le spectre.
- **Pas plus de quelques utilisations par heure** : si chaque transition est filtrée, plus aucune ne ressort. Le filtre est une épice, pas un ingrédient principal.
- **Toujours revenir au centre** : un filtre oublié à moitié ouvert « vole » des fréquences pendant des minutes sans qu'on comprenne pourquoi le son est faible. Vérifie après chaque usage.

## Exercice de la leçon

Trois exercices de 5 minutes : (1) sorties de morceau au high-pass seul ; (2) montée + retour pile sur le drop, 10 fois, au métronome de la structure ; (3) le test de sobriété — un set de 20 minutes avec DROIT À DEUX filtres seulement. Choisir ses moments, c'est tout l'art.`,
      quiz: [
        {
          question: "Que fait un filtre high-pass (bouton vers la droite) ?",
          options: [
            "Il retire progressivement les graves, le son devient fin et léger",
            "Il retire les aigus, le son devient sourd",
            "Il augmente le volume",
            "Il change le BPM",
          ],
          correctIndex: 0,
          explanation:
            "High-pass = « laisse passer le haut » : les graves disparaissent en premier quand on tourne vers la droite.",
        },
        {
          question: "Quel usage du filtre décuple l'impact d'un drop ?",
          options: [
            "High-pass progressif pendant la montée, retour au centre pile sur le drop",
            "Low-pass à fond pendant tout le morceau",
            "Filtrer les deux morceaux en même temps",
            "Résonance au maximum en permanence",
          ],
          correctIndex: 0,
          explanation:
            "Le manque créé par le filtre rend le retour du spectre complet physiquement jouissif — si le timing est exact.",
        },
        {
          question: "Quelle vérification fait-on après chaque usage du filtre ?",
          options: [
            "Qu'il est bien revenu au centre (position neutre)",
            "Que la résonance est au maximum",
            "Que le morceau a changé de tonalité",
            "Aucune, le filtre se replace seul",
          ],
          correctIndex: 0,
          explanation:
            "Un filtre à moitié ouvert oublié affaiblit le son durablement — l'erreur discrète la plus répandue.",
        },
      ],
    },
    // ============================================================ 5
    {
      title: "Ne jamais saturer : vumètres, limiteur et volume de salle",
      duration: 15,
      content: `Dernier maillon de la chaîne propre : la gestion des niveaux de sortie. C'est ici que se joue la différence entre un son « gros » et un son « fort et pénible ».

## Lire les vumètres (pour de vrai)

- **Vumètre de voie** : le niveau du morceau APRÈS gain et EQ. Réglage : leçon 1.
- **Vumètre master** : la somme de tout ce qui sort. C'est LUI qui ne doit jamais s'installer dans le rouge.
- Pendant une transition, deux voies s'additionnent : un master qui affichait -6 dB peut bondir de plusieurs dB. C'est EXACTEMENT à ça que sert la marge constituée en réglant les voies modérément.

Réflexe : si le master monte trop pendant les chevauchements, ce ne sont pas les faders qu'il faut pousser le reste du temps — ce sont les gains de voie qu'il faut assagir.

## Le limiteur : airbag, pas oreiller

Beaucoup de matériels et logiciels ont un limiteur sur le master : il empêche le signal de dépasser le plafond. C'est une sécurité anti-catastrophe, PAS un outil de mix : un limiteur qui travaille en permanence écrase les transitoires, le son devient plat et fatigant. Si le témoin du limiteur clignote souvent : baisse le master et/ou les gains.

## « Plus fort » ne veut pas dire « mieux »

Dans la salle, le volume se règle UNE fois au niveau adapté (système, pièce, moment de la soirée) — puis on n'y touche presque plus. L'erreur du débutant : compenser une piste qui se vide en montant le son. Ça vide la piste plus vite (fatigue) et ça détruit la marge. L'énergie vient de la SÉLECTION, pas des décibels.

## Protéger tes oreilles

Ton outil de travail, ce sont tes oreilles — et elles ne se réparent pas.

- Casque : volume minimal confortable, pauses régulières.
- En soirée : bouchons filtrants (atténuation uniforme) — les pros en portent.
- Sifflement après une session = signal d'alarme à prendre au sérieux.

*Astuce DeckLab : l'outil Analyse de loudness (section Outils) mesure le LUFS et le pic de tes fichiers et enregistrements — idéal pour vérifier qu'un mix enregistré ne sature pas.*

## Exercice de la leçon

Enregistre 15 minutes de mix, puis passe l'enregistrement dans l'Analyse de loudness : pic au-dessus de -1 dBFS ou limiteur entendu ? Recommence en baissant les gains de 3 dB. Compare les deux versions À VOLUME D'ÉCOUTE ÉGAL : la version avec de la marge respire mieux. Ton oreille vient d'apprendre la leçon la plus contre-intuitive du son.`,
      quiz: [
        {
          question: "Pourquoi le master peut-il bondir pendant une transition ?",
          options: [
            "Deux voies s'additionnent : leurs niveaux se cumulent",
            "Le limiteur augmente le volume",
            "Le crossfader double le signal",
            "C'est un bug du logiciel",
          ],
          correctIndex: 0,
          explanation:
            "La somme de deux morceaux dépasse chacun d'eux : la marge prévue sur les voies absorbe ce cumul.",
        },
        {
          question: "Quel est le bon usage du limiteur master ?",
          options: [
            "Sécurité anti-accident uniquement — s'il travaille souvent, on baisse les niveaux",
            "Le faire travailler en permanence pour un son plus gros",
            "Le désactiver toujours",
            "S'en servir pour égaliser les morceaux",
          ],
          correctIndex: 0,
          explanation:
            "Un limiteur sollicité en continu écrase la dynamique : c'est un airbag, pas une méthode de mix.",
        },
        {
          question: "La piste se vide : que fait le DJ soigné ?",
          options: [
            "Il questionne sa sélection — il ne monte pas le volume",
            "Il monte le master de 6 dB",
            "Il pousse tous les gains dans le rouge",
            "Il coupe les graves définitivement",
          ],
          correctIndex: 0,
          explanation:
            "Monter le son fatigue et vide la piste plus vite : l'énergie d'une soirée vient des morceaux choisis.",
        },
      ],
    },
    // ============================================================ 6
    {
      title: "La routine « son propre » : checklist et entraînement",
      duration: 13,
      content: `Synthèse du cours en une routine applicable dès ce soir, et pour toujours.

## La checklist avant de jouer

1. Tous les gains à midi, tous les EQ à midi, filtres au centre.
2. Master et casque à volume modéré.
3. Premier morceau : gain réglé au vumètre de voie (crêtes haut du vert) AVANT de lancer.
4. Limiteur : témoin au repos.

## Le rituel par morceau (devient un réflexe en 2 semaines)

- **À la pré-écoute** : régler le GAIN du nouveau morceau (vumètre + comparaison casque).
- **Avant l'entrée** : lows du nouveau morceau coupés, fader prêt.
- **Pendant** : entrée en début de phrase → cohabitation EQ → bass swap franc sur le « 1 » → sortie au fader (± filtre high-pass).
- **Après** : EQ et filtre de la voie libérée remis à zéro. TOUJOURS. La table doit être « propre » pour le morceau suivant.

## Les 5 fautes de son qui trahissent l'amateur

1. Saut de volume à chaque changement de morceau (gain non réglé).
2. Deux basses qui cohabitent (pas de bass swap).
3. Master dans le rouge, son dur (pas de marge).
4. Filtre oublié à moitié ouvert (son faible inexpliqué).
5. Boost d'EQ permanent « pour l'énergie » (dureté, fatigue).

Réécoute n'importe quel enregistrement de tes mixes avec cette liste : chaque faute identifiée est un progrès programmé.

## Programme d'entraînement (2 semaines)

- **Jours 1-3** : gains uniquement. 20 morceaux réglés au vumètre, les yeux fermés sur le reste.
- **Jours 4-7** : transitions au bass swap, même couple de morceaux, enregistrées et réécoutées.
- **Jours 8-10** : ajoute les sorties au filtre high-pass. Deux filtres max par session de 20 minutes.
- **Jours 11-14** : sets complets de 30 minutes, checklist appliquée, analyse au casque le lendemain (l'oreille fraîche entend tout).

## La suite dans l'Academy

Ton son est propre : il est temps de le rendre MUSICAL. Le cours « Enchaînements & phrasé musical » travaille le timing fin des transitions, et « Le mix harmonique en pratique » t'apprend à choisir des morceaux qui se marient naturellement.`,
      quiz: [
        {
          question: "Que fait-on systématiquement après avoir libéré une voie ?",
          options: [
            "On remet ses EQ et son filtre à zéro pour le morceau suivant",
            "On la laisse telle quelle",
            "On coupe l'alimentation du deck",
            "On monte son gain pour le prochain morceau",
          ],
          correctIndex: 0,
          explanation:
            "Une table « propre » évite les mauvaises surprises : le prochain morceau entre sur des réglages neutres.",
        },
        {
          question: "Quel symptôme signale un filtre oublié à moitié ouvert ?",
          options: [
            "Un son anormalement faible ou fin sans raison apparente",
            "Un BPM qui dérive",
            "Des vumètres éteints",
            "Un morceau qui saute",
          ],
          correctIndex: 0,
          explanation:
            "Le filtre vole des fréquences discrètement : c'est la cause n°1 du « pourquoi ça sonne petit ?! ».",
        },
        {
          question: "Pourquoi réécouter ses mixes le lendemain ?",
          options: [
            "L'oreille reposée détecte les défauts que l'oreille fatiguée a manqués",
            "Parce que l'enregistrement change pendant la nuit",
            "Pour effacer les fichiers plus vite",
            "Ce n'est pas utile",
          ],
          correctIndex: 0,
          explanation:
            "Après une session, l'oreille est habituée et fatiguée : le recul d'une nuit rend l'analyse bien plus fiable.",
        },
      ],
    },
  ],
};

export default courseData;
