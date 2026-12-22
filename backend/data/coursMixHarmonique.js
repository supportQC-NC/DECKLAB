// backend/data/coursMixHarmonique.js — cours « Le mix harmonique en
// pratique » : Camelot, analyse de bibliothèque, règles et transgressions.
// Contenu original DeckLab (DEC-036).

const courseData = {
  title: "Le mix harmonique en pratique",
  slug: "mix-harmonique-pratique",
  description:
    "Mixer des morceaux qui se marient musicalement, pas seulement rythmiquement : comprendre les tonalités sans solfège, maîtriser la roue Camelot, analyser et taguer sa bibliothèque, appliquer les règles de compatibilité — et savoir quand les casser.",
  level: "intermediate",
  language: "fr",
  status: "published",
  lessons: [
    // ============================================================ 1
    {
      title: "Pourquoi certains mixes sonnent « juste » (et d'autres non)",
      duration: 13,
      content: `Deux morceaux parfaitement calés en tempo peuvent quand même sonner FAUX ensemble. Si tu as déjà vécu ça, ce cours va mettre des mots (et une méthode) sur ton intuition.

## La tonalité, sans solfège

Chaque morceau est construit autour d'une **tonalité** : un ensemble de notes qui « vont ensemble », organisé autour d'une note de base. Exemple : La mineur = la famille de notes centrée sur La, avec une couleur plutôt mélancolique ; Do majeur = la même famille de notes, mais centrée sur Do, couleur plus lumineuse.

Quand deux morceaux jouent en même temps, leurs notes se superposent :

- **Tonalités compatibles** : les notes communes dominent → le chevauchement sonne comme un seul morceau, riche.
- **Tonalités éloignées** : des notes qui « frottent » se percutent → dissonance, sensation de fausseté, même avec un calage rythmique parfait.

## Quand est-ce que ça compte vraiment ?

L'harmonie compte d'autant plus que le chevauchement est LONG et MÉLODIQUE :

- Longs blends de house/trance avec nappes et voix : crucial.
- Cut hip-hop d'un temps, ou transition sur percussions seules : quasi indifférent.
- Acapella posée sur un instrumental : absolument critique (c'est le cœur du mashup).

Autrement dit : le mix harmonique n'est pas une religion, c'est un OUTIL — indispensable dans certains styles, optionnel dans d'autres.

## Ce que ce cours va te donner

1. Un système de notation simple (Camelot) qui évite tout solfège.
2. Une bibliothèque entièrement analysée et taguée.
3. Des règles de déplacement concrètes (+1, -1, relative, +2, +7).
4. Le discernement pour savoir quand t'en affranchir.

## Exercice de la leçon

Prends deux morceaux que tu trouves « magiques » ensemble, et deux qui « frottent » sans que tu saches pourquoi. Garde ces deux couples sous la main : à la leçon 3, tu vérifieras leurs tonalités — et tu comprendras EXACTEMENT pourquoi ton oreille avait raison.`,
      quiz: [
        {
          question: "Deux morceaux calés au même BPM peuvent-ils sonner faux ensemble ?",
          options: [
            "Oui : si leurs tonalités sont incompatibles, les notes frottent",
            "Non, le calage rythmique suffit toujours",
            "Seulement si les volumes sont différents",
            "Seulement en vinyle",
          ],
          correctIndex: 0,
          explanation:
            "Le calage règle le QUAND des notes ; la tonalité règle le QUOI. Les deux dimensions sont indépendantes.",
        },
        {
          question: "Dans quelle situation l'harmonie est-elle la plus critique ?",
          options: [
            "Longs chevauchements mélodiques et acapellas posées sur instrumentaux",
            "Cuts d'un temps en hip-hop",
            "Transitions sur percussions seules",
            "Elle compte toujours autant, partout",
          ],
          correctIndex: 0,
          explanation:
            "Plus le chevauchement est long et mélodique, plus les notes des deux morceaux cohabitent — et plus la compatibilité pèse.",
        },
        {
          question: "Qu'est-ce qu'une tonalité ?",
          options: [
            "Un ensemble de notes qui vont ensemble, organisé autour d'une note de base",
            "La vitesse du morceau",
            "Le volume des graves",
            "Le nom du refrain",
          ],
          correctIndex: 0,
          explanation:
            "La tonalité définit la « famille de notes » du morceau et sa couleur (majeure lumineuse, mineure mélancolique).",
        },
      ],
    },
    // ============================================================ 2
    {
      title: "La roue Camelot : le GPS des tonalités",
      duration: 15,
      content: `Les musiciens notent les tonalités « Si bémol mineur », « Fa dièse majeur »… Illisible en cabine à 2 h du matin. Le système **Camelot** traduit tout ça en codes simples : un chiffre (1 à 12) + une lettre (A ou B).

## Le code

- **Le chiffre (1-12)** : la position sur la roue, comme les heures d'une horloge.
- **La lettre** : **A = mineur** (couleurs sombres, mélancoliques — la majorité de la musique de club), **B = majeur** (couleurs lumineuses).

Exemples : La mineur = 8A. Do majeur = 8B. Mi mineur = 9A.

## Comment la roue est construite

Ce n'est pas un gadget : la roue est arrangée pour que **la proximité géographique = la compatibilité musicale**.

- **Voisins horizontaux (±1)** : 8A → 7A ou 9A — les tonalités partagent presque toutes leurs notes.
- **Voisin vertical (même chiffre, autre lettre)** : 8A ↔ 8B — la « relative » : EXACTEMENT les mêmes notes, seule la note de base change. Compatibilité parfaite, mais changement d'humeur (sombre ↔ lumineux).
- **Loin sur la roue** : de moins en moins de notes communes → risque de frottement croissant.

## Les autres notations que tu croiseras

- **Open Key** (Traktor) : même principe, codes « 1m-12m / 1d-12d ».
- **Notation classique** : « Am », « F#m », « Bb »…

*Les trois notations désignent les mêmes tonalités : l'outil « Notations de clés » de DeckLab (section Outils) fait la correspondance complète, et la « Roue Camelot » interactive te montre les compatibilités en un clic.*

## Exercice de la leçon

Ouvre la Roue Camelot interactive de DeckLab. Clique sur 8A : observe les compatibilités proposées. Puis trouve de tête, AVANT de cliquer, les compatibles de 5A, puis de 11B. Vérifie. Quand tu réponds sans hésiter, le système est à toi.`,
      quiz: [
        {
          question: "Dans le code Camelot, que signifie la lettre A ?",
          options: [
            "Tonalité mineure (couleur sombre, majoritaire en club)",
            "Tonalité majeure",
            "Morceau acapella",
            "BPM supérieur à 120",
          ],
          correctIndex: 0,
          explanation: "A = mineur, B = majeur. La majorité de la musique de club est en mineur.",
        },
        {
          question: "Que sont 8A et 8B l'un pour l'autre ?",
          options: [
            "Des relatives : exactement les mêmes notes, humeur différente",
            "Des tonalités incompatibles",
            "Le même morceau à deux vitesses",
            "Une erreur de notation",
          ],
          correctIndex: 0,
          explanation:
            "Même chiffre, lettre différente = relative majeure/mineure : compatibilité parfaite, couleur émotionnelle différente.",
        },
        {
          question: "Quel principe organise la roue Camelot ?",
          options: [
            "La proximité sur la roue reflète la compatibilité musicale",
            "L'ordre alphabétique des morceaux",
            "Le classement par BPM",
            "Le hasard historique",
          ],
          correctIndex: 0,
          explanation:
            "Les cases voisines partagent un maximum de notes : plus on s'éloigne, plus le risque de dissonance augmente.",
        },
      ],
    },
    // ============================================================ 3
    {
      title: "Analyser et taguer toute sa bibliothèque",
      duration: 16,
      content: `Le mix harmonique ne sert à rien si tu dois deviner les tonalités en pleine soirée. Tout se joue dans la préparation : une bibliothèque analysée, vérifiée, et des playlists pensées « clé ».

## L'analyse automatique

Tous les logiciels DJ modernes (rekordbox, Serato, Traktor, VirtualDJ, Mixxx…) détectent la tonalité à l'analyse du fichier :

1. Active la détection de tonalité dans les préférences (et choisis l'affichage Camelot/Open Key si disponible).
2. Lance l'analyse sur TOUTE la bibliothèque (la nuit, si elle est grosse).
3. Affiche la colonne « Key » dans ta vue de navigation, à côté du BPM.

## L'analyse se trompe — et c'est normal

Les algorithmes de détection sont bons, pas parfaits (morceaux riches en percussions, modulations, intros atonales…). Deux réflexes :

- **Vérifier les morceaux clés** : tes 50 morceaux les plus joués méritent une vérification d'oreille — mixe-les avec un morceau de tonalité connue et écoute si « ça frotte ».
- **Croiser les sources** en cas de doute : deux logiciels différents qui donnent la même clé = confiance élevée.

*L'outil « Détection de clé » de DeckLab (section Outils) donne un deuxième avis en local : dépose le fichier, compare avec ton logiciel.*

## Organiser pour la cabine

- **Trie tes playlists par clé** (colonne Key) : les voisins harmoniques se retrouvent côte à côte naturellement.
- **Intègre la clé au nom du fichier ou au commentaire** si ton workflow le permet (ex. « 8A - 124 - Titre ») : lisible partout, même sur un matériel inconnu.
- **Prépare des mini-groupes** : 3-4 morceaux d'une même zone de la roue (ex. 7A/8A/8B) = une « poche harmonique » prête à jouer.

## Attention au keylock et au pitch

Changer la vitesse SANS keylock change la tonalité (environ un demi-ton par ±6 %). Avec keylock : la tonalité tient, dans la limite du raisonnable. Si tu pitches fortement, la clé affichée peut ne plus être la clé réelle — garde-le en tête sur les gros écarts.

## Exercice de la leçon

Analyse ta bibliothèque complète, affiche la colonne Key, puis vérifie à l'oreille les tonalités de tes deux couples de la leçon 1 : le couple « magique » est-il voisin sur la roue ? Le couple qui « frotte » est-il éloigné ? (Dans l'immense majorité des cas : oui et oui.)`,
      quiz: [
        {
          question: "Que fait-on après l'analyse automatique de la bibliothèque ?",
          options: [
            "On vérifie à l'oreille les morceaux les plus joués — l'algorithme peut se tromper",
            "On fait une confiance aveugle à 100 % des résultats",
            "On supprime les morceaux sans tonalité détectée",
            "Rien, l'analyse suffit toujours",
          ],
          correctIndex: 0,
          explanation:
            "La détection est fiable mais pas parfaite : les morceaux stratégiques méritent une vérification humaine.",
        },
        {
          question: "Qu'est-ce qu'une « poche harmonique » ?",
          options: [
            "Un mini-groupe de morceaux de tonalités voisines, prêt à enchaîner",
            "Une sacoche pour ranger les casques",
            "Un effet de la table de mixage",
            "Un dossier de morceaux sans clé",
          ],
          correctIndex: 0,
          explanation:
            "Préparer des groupes de 3-4 morceaux compatibles (ex. 7A/8A/8B) simplifie énormément les choix en cabine.",
        },
        {
          question: "Que se passe-t-il si on change la vitesse SANS keylock ?",
          options: [
            "La tonalité change (environ un demi-ton par ±6 %)",
            "Rien, la tonalité est fixe",
            "Le morceau s'arrête",
            "Le BPM affiché disparaît",
          ],
          correctIndex: 0,
          explanation:
            "Vitesse et hauteur sont liées sans keylock : un gros pitch rend la clé affichée inexacte.",
        },
      ],
    },
    // ============================================================ 4
    {
      title: "Les règles de déplacement : ±1, relative, +2, +7",
      duration: 17,
      content: `Ta bibliothèque est taguée : voici les déplacements sur la roue, du plus sûr au plus expressif. Notation : on part du morceau en cours.

## Niveau 0 — Même case (8A → 8A)

Compatibilité totale. Parfait pour les longs blends… mais attention à la monotonie : trois morceaux de suite dans la MÊME clé peuvent endormir l'oreille. À utiliser, pas à habiter.

## Niveau 1 — Les voisins (±1 : 8A → 7A ou 9A)

LE déplacement de croisière du mix harmonique. Presque toutes les notes sont communes, mais la couleur bouge subtilement :

- **+1 (8A → 9A)** : sensation d'avancée, très légère montée de fraîcheur. Le sens « naturel » pour faire avancer un set.
- **-1 (8A → 7A)** : sensation d'apaisement, de retour. Utile pour redescendre après un pic.

## Niveau 1 bis — La relative (8A ↔ 8B)

Mêmes notes, humeur inversée : passer de mineur à majeur « ouvre » et illumine le set ; l'inverse l'assombrit et le creuse. Un levier ÉMOTIONNEL puissant qui ne coûte aucune compatibilité.

## Niveau 2 — L'energy boost (+2 : 8A → 10A)

Moins de notes communes : à réserver aux transitions FRANCHES (pas aux longs blends). Effet : un coup d'accélérateur perceptible dans l'énergie du set. Très utilisé juste avant ou sur un moment fort. À doser — deux boosts d'affilée fatiguent.

## Niveau 3 — La quinte (+7 : 8A → 3A)

Le déplacement « musicien » : tonalités liées par une quinte, transition brillante et assumée. Fonctionne étonnamment bien sur des transitions courtes et nettes. À tester à la maison avant d'oser en soirée.

## Tableau de bord mental

Avant chaque choix de morceau, la question devient : « Où suis-je sur la roue, et quel EFFET je veux ? » — continuité (±1), changement d'humeur (relative), coup de boost (+2), éclat (+7). Le mix harmonique n'est pas une contrainte : c'est un volant.

*Rappel : la Roue Camelot interactive de DeckLab surligne tous ces déplacements pour n'importe quelle clé de départ.*

## Exercice de la leçon

Construis sur papier (ou avec le Générateur de playlists DeckLab) une suite de 8 morceaux de ta bibliothèque qui suit ce chemin : 2 morceaux en ±1, une relative, 2 morceaux en ±1, un +2, retour ±1. Mixe-la. Tu viens de « conduire » ton premier set harmonique.`,
      quiz: [
        {
          question: "Quel est le déplacement « de croisière » du mix harmonique ?",
          options: [
            "±1 sur la roue (voisins horizontaux)",
            "+6 (traversée de la roue)",
            "Rester dans la même clé toute la soirée",
            "Changer de lettre et de chiffre au hasard",
          ],
          correctIndex: 0,
          explanation:
            "Les voisins ±1 partagent presque toutes leurs notes : compatibilité maximale avec un léger mouvement de couleur.",
        },
        {
          question: "Quel effet produit le passage à la relative (8A → 8B) ?",
          options: [
            "Changement d'humeur (sombre ↔ lumineux) sans perte de compatibilité",
            "Une montée de tempo",
            "Une dissonance volontaire",
            "Aucun effet",
          ],
          correctIndex: 0,
          explanation:
            "Mêmes notes, note de base différente : le levier émotionnel le moins risqué de la roue.",
        },
        {
          question: "Pourquoi réserver le +2 (energy boost) aux transitions franches ?",
          options: [
            "Moins de notes communes : un long blend exposerait les frottements",
            "Parce qu'il est interdit en club",
            "Parce qu'il change le BPM",
            "Il n'y a aucune raison",
          ],
          correctIndex: 0,
          explanation:
            "Le +2 apporte son coup de fouet sur une transition nette ; étiré en long chevauchement, il frotte.",
        },
      ],
    },
    // ============================================================ 5
    {
      title: "Quand casser les règles (et comment le faire bien)",
      duration: 14,
      content: `Le danger du mix harmonique, c'est d'en devenir l'esclave : des sets techniquement parfaits… et plats. Les règles décrivent ce qui marche par défaut — pas ce qui est interdit.

## Les cas où la clé compte peu

1. **La transition percussive** : si le chevauchement se fait sur des sections rythmiques (intro/outro sans mélodie), il n'y a presque pas de notes à faire frotter. Beaucoup de morceaux de club sont CONSTRUITS pour ça.
2. **Le cut franc** : un cut d'un temps, un écho-out, un spinback… quand les morceaux ne se superposent pas, la compatibilité harmonique est hors sujet. C'est l'arme du hip-hop et de l'open format.
3. **Le break de silence ou d'effet** : montée → coupure → drop du nouveau morceau. L'oreille « oublie » la tonalité précédente en une seconde de rupture.

## Le clash assumé

Parfois, tu VEUX la rupture : passer d'une deep house hypnotique à un titre funk éclatant, changer complètement d'univers à 1 h du matin. Dans ce cas :

- Fais-le FRANCHEMENT (cut, effet, break) — pas en long blend.
- Fais-le sur un moment d'énergie (fin de phrase, après un drop).
- Assume : un changement net lu comme une INTENTION galvanise ; le même changement en blend mou sonne comme une erreur.

## La priorité éternelle : le morceau juste

Règle de décision en cabine : **le bon morceau au bon moment bat le morceau harmonique au mauvais moment.** Si la piste réclame CE titre et qu'il est à l'autre bout de la roue : transition franche, et en avant. L'harmonie est ton majordome, pas ton maître.

## La pratique du « pitch-shift » (avancé)

Certains DJs ajustent la tonalité d'un morceau (keyshift ±1 demi-ton, disponible sur la plupart des logiciels) pour le rapprocher du suivant. Efficace, mais : au-delà d'un demi-ton, les voix sonnent artificielles. À manier en touche finale, pas en béquille systématique.

## Exercice de la leçon

Prends deux morceaux VOLONTAIREMENT incompatibles (éloignés sur la roue). Enchaîne-les trois fois : (1) en long blend mélodique — écoute le frottement ; (2) en cut franc sur fin de phrase ; (3) avec une montée d'effet et une coupure avant le drop. Conclusion à vivre soi-même : la MANIÈRE de transiter change tout.`,
      quiz: [
        {
          question: "Dans quel cas la compatibilité harmonique importe-t-elle peu ?",
          options: [
            "Quand les morceaux ne se superposent pas (cut franc) ou sur sections percussives",
            "Pendant un long blend de nappes mélodiques",
            "Quand on pose une acapella sur un instrumental",
            "Elle importe toujours autant",
          ],
          correctIndex: 0,
          explanation:
            "Sans superposition mélodique, pas de notes qui frottent : cuts, breaks et sections rythmiques libèrent des règles.",
        },
        {
          question: "Comment réussir un clash de tonalités volontaire ?",
          options: [
            "Franchement : cut, effet ou break, sur un moment d'énergie, en l'assumant",
            "En long blend très doux pour le cacher",
            "En baissant le volume pendant 30 secondes",
            "C'est impossible à réussir",
          ],
          correctIndex: 0,
          explanation:
            "Une rupture nette est perçue comme une intention artistique ; la même rupture diluée en blend sonne comme une erreur.",
        },
        {
          question: "Quelle est la priorité finale en cabine ?",
          options: [
            "Le bon morceau au bon moment, même s'il n'est pas harmonique",
            "Respecter la roue Camelot à tout prix",
            "Ne jamais dépasser ±1",
            "Jouer uniquement des morceaux en 8A",
          ],
          correctIndex: 0,
          explanation:
            "L'harmonie est un outil au service de la soirée : la lecture du public garde toujours le dernier mot.",
        },
      ],
    },
    // ============================================================ 6
    {
      title: "Construire un set harmonique de A à Z",
      duration: 16,
      content: `Dernière étape : assembler tout le cours dans une méthode de préparation complète, de la bibliothèque au set joué.

## Étape 1 — Le point de départ

Choisis ton morceau d'ouverture selon le CONTEXTE (warm-up doux ? peak time ?), puis note sa clé. Elle devient ta position de départ sur la roue.

## Étape 2 — Tracer un chemin, pas une prison

Un bon chemin harmonique de set d'une heure (±15 morceaux) ressemble à :

- Une **direction générale** : par exemple dériver lentement de 5A vers 9A sur la soirée (+1 par-ci par-là), avec 2 ou 3 passages en relative (B) pour les moments lumineux.
- Des **poches** de 3-4 morceaux compatibles (leçon 3) posées le long du chemin.
- 1 ou 2 **jokers énergie** : un +2 prévu pour le moment fort, une rupture franche assumée pour le changement d'univers.

Le chemin donne un squelette rassurant ; les poches laissent la liberté de choisir selon la piste.

## Étape 3 — Le filet BPM

L'harmonie ne remplace pas le tempo : vérifie que ton chemin reste jouable en BPM (écarts raisonnables entre morceaux consécutifs, cohérents avec ton style). Clé compatible + BPM à ±10 : prévois la technique (moitié/double temps, palier intermédiaire — le cours « Mixer tous les styles » en parle).

*Le Générateur de playlists harmoniques de DeckLab fait exactement ce travail : il ordonne une liste selon les règles Camelot ET la proximité de BPM, et exporte le résultat.*

## Étape 4 — Jouer AVEC le plan, pas LE plan

En soirée : le plan est ton filet, la piste est ton guide. Si le public adore la zone où tu es, reste dans la poche plus longtemps. S'il décroche, saute à la poche suivante par une transition franche. Le set harmonique réussi est celui où PERSONNE ne remarque le système — on remarque juste que « tout coulait ».

## Récapitulatif du cours en 5 réflexes

1. Bibliothèque analysée, clés vérifiées sur les morceaux clés.
2. Position connue sur la roue à tout moment.
3. Croisière en ±1 et relatives, boosts +2 dosés.
4. Ruptures franches quand la soirée le demande — assumées.
5. Le public d'abord, la roue ensuite.

## Exercice final

Prépare et ENREGISTRE un set d'une heure selon la méthode complète (chemin + poches + jokers). Réécoute en notant chaque transition : harmonique réussie / harmonique ratée / rupture assumée. Puis rejoue le même set en changeant UN joker. C'est en comparant deux versions qu'on entend ce que l'harmonie apporte vraiment.`,
      quiz: [
        {
          question: "À quoi ressemble un bon plan harmonique de set ?",
          options: [
            "Une direction générale + des poches de morceaux compatibles + des jokers",
            "Une liste figée de morceaux à jouer dans l'ordre exact",
            "Aucun plan, uniquement l'improvisation",
            "Quinze morceaux dans la même clé",
          ],
          correctIndex: 0,
          explanation:
            "Le chemin donne un squelette, les poches donnent la liberté : on joue AVEC le plan, pas LE plan.",
        },
        {
          question: "Pourquoi vérifier les BPM d'un chemin harmonique ?",
          options: [
            "La compatibilité de clé ne garantit pas des tempos enchaînables",
            "Parce que la clé change le BPM",
            "Pour remplir la colonne du logiciel",
            "Ce n'est pas nécessaire",
          ],
          correctIndex: 0,
          explanation:
            "Harmonie et tempo sont deux dimensions indépendantes : un set jouable respecte les deux.",
        },
        {
          question: "À quoi reconnaît-on un set harmonique réussi ?",
          options: [
            "Personne ne remarque le système — tout semble couler naturellement",
            "Le public identifie chaque règle Camelot utilisée",
            "Toutes les transitions durent 64 temps",
            "Le DJ n'a jamais regardé la piste",
          ],
          correctIndex: 0,
          explanation:
            "L'harmonie est un artisanat invisible : elle se ressent dans la fluidité, pas dans la démonstration.",
        },
      ],
    },
  ],
};

export default courseData;
