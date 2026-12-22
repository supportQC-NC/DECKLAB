// backend/data/coursMashup.js — cours « Construire un mashup » : choisir,
// préparer et assembler acapella + instrumental, dans le respect du droit
// d'auteur. Contenu original DeckLab (DEC-036).

const courseData = {
  title: "Construire un mashup : acapella + instru, pas à pas",
  slug: "construire-un-mashup",
  description:
    "La recette complète du mashup : comprendre le cadre légal, choisir une acapella et un instrumental réellement compatibles (tempo ET tonalité), préparer les fichiers, assembler en live sur deux decks ou proprement dans un éditeur, structurer les montées — et tester le résultat en mix.",
  level: "intermediate",
  language: "fr",
  status: "published",
  lessons: [
    // ============================================================ 1
    {
      title: "Le mashup : définition, culture… et cadre légal",
      duration: 14,
      content: `Un **mashup**, c'est la rencontre de deux morceaux (ou plus) : typiquement la voix de l'un (**acapella**) posée sur la musique de l'autre (**instrumental**). Bien fait, c'est l'arme secrète d'un set : le public reconnaît DEUX morceaux qu'il aime, en même temps.

## Petit vocabulaire

- **Acapella** : la piste de voix isolée d'un morceau.
- **Instrumental** : le morceau sans ses voix.
- **Bootleg / edit** : remix ou montage non officiel d'un morceau.
- **DIY acapella** : acapella « extraite » par séparation de sources (IA) quand la version officielle n'existe pas.

## Parlons franchement du droit d'auteur

Un mashup utilise des œuvres qui appartiennent à leurs auteurs, compositeurs et producteurs. Concrètement :

- **Travailler chez soi** sur un mashup pour s'entraîner et le jouer dans ses sets : c'est la pratique courante du métier (le set DJ s'appuie de toute façon sur des œuvres, gérées selon les accords des lieux avec les sociétés d'auteurs).
- **PUBLIER le mashup** (plateformes, téléchargement, vente) **sans autorisation des ayants droit : c'est une contrefaçon.** Certaines plateformes le tolèrent plus que d'autres, mais le retrait, le strike, voire des poursuites restent possibles à tout moment. Ce cours ne t'apprendra PAS à contourner cela.
- **Les bonnes sources** : acapellas et instrumentaux officiellement mis à disposition par les artistes et labels (packs de remix, concours officiels, banques dédiées, achats). *L'annuaire Music Discovery de DeckLab référence précisément ce type de ressources officielles.*

## La règle DeckLab

On crée pour SES sets, à partir de sources propres autant que possible, et on ne diffuse publiquement qu'avec autorisation. C'est à la fois la position légale et le respect du travail des artistes qu'on mixe.

## Exercice de la leçon

Explore l'annuaire Music Discovery (catégorie Acapellas et Packs de remixes) et repère 3 acapellas officielles + 3 instrumentaux dans des styles que tu joues. Ils serviront de matière première pour tout le cours.`,
      quiz: [
        {
          question: "Que risque-t-on en publiant un mashup sans autorisation des ayants droit ?",
          options: [
            "C'est une contrefaçon : retrait, strike, voire poursuites",
            "Rien, les mashups sont libres de droits",
            "Une simple limite de téléchargements",
            "Uniquement une perte de qualité audio",
          ],
          correctIndex: 0,
          explanation:
            "Les œuvres utilisées appartiennent à leurs ayants droit : la diffusion publique sans autorisation est illégale, même si elle est parfois tolérée.",
        },
        {
          question: "Quelle est la meilleure source d'acapellas et d'instrumentaux ?",
          options: [
            "Les ressources officiellement mises à disposition par artistes et labels",
            "N'importe quel site de téléchargement",
            "Les rips de vidéos en ligne",
            "Les fichiers trouvés sur des forums anonymes",
          ],
          correctIndex: 0,
          explanation:
            "Packs de remix officiels, concours et banques dédiées : légal, et de bien meilleure qualité audio.",
        },
        {
          question: "Qu'est-ce qu'une acapella ?",
          options: [
            "La piste de voix isolée d'un morceau",
            "Un morceau sans voix",
            "Un effet de réverbération",
            "Un genre musical italien",
          ],
          correctIndex: 0,
          explanation:
            "Acapella = voix seule ; instrumental = musique seule. Le mashup les recombine.",
        },
      ],
    },
    // ============================================================ 2
    {
      title: "Choisir un couple compatible : BPM et tonalité d'abord",
      duration: 16,
      content: `90 % de la réussite d'un mashup se joue AVANT toute manipulation : dans le choix du couple acapella/instru. Deux critères techniques non négociables, puis les critères artistiques.

## Critère 1 : le tempo (BPM)

- Note le BPM D'ORIGINE de l'acapella (celui du morceau dont elle vient) et celui de l'instrumental.
- **Écart ≤ 6-8 %** : l'acapella peut être calée par simple time-stretch sans dénaturer la voix.
- **Écart plus grand** : la voix s'étire ou se compresse audiblement (« effet chipmunk » ou voix traînante). Possible en assumant l'effet, risqué sinon.
- **Cas du moitié/double** : une acapella hip-hop à 90 BPM se pose très bien sur un instru house à 122-126 en « half-time feel » — la voix coule à la moitié du tempo. Un grand classique qui élargit énormément les possibilités.

## Critère 2 : la tonalité

LE critère que les débutants oublient — et qui fait les mashups qui « frottent » :

- Clé de l'acapella vs clé de l'instru : **même case Camelot ou relative (8A↔8B) = idéal** ; voisins ±1 = souvent bon ; au-delà = vérification d'oreille obligatoire.
- Un **keyshift de ±1 demi-ton** sur l'instrumental peut sauver un couple presque compatible. Au-delà, l'instru se dénature.
- Vérifie TOUJOURS à l'oreille sur les passages les plus mélodiques de la voix (refrain tenu) : c'est là que ça frotte en premier.

## Les critères artistiques

- **Le contraste qui fait sens** : voix rap sur instru disco, voix pop sur techno… Les meilleurs mashups créent une surprise COHÉRENTE.
- **L'espace** : un instru très chargé en mélodies lutte contre la voix. Les instrus « ouverts » (groove fort, mélodie discrète) accueillent mieux une acapella.
- **La notoriété croisée** : une voix connue sur un instru pointu (ou l'inverse) = le meilleur des deux mondes pour une piste de danse.

## Exercice de la leçon

Avec tes ressources de la leçon 1 : construis un tableau (titre, BPM, clé Camelot) et identifie les couples viables selon les deux critères techniques. Garde ton meilleur couple : ce sera TON mashup pour la suite du cours. *Les outils Détection de clé et Tap BPM de DeckLab complètent les métadonnées manquantes.*`,
      quiz: [
        {
          question: "Quel écart de BPM reste raisonnable pour caler une acapella sans la dénaturer ?",
          options: [
            "Environ 6 à 8 % maximum (ou le cas moitié/double)",
            "N'importe quel écart, le time-stretch est parfait",
            "0 % : il faut un BPM identique",
            "Jusqu'à 50 % sans problème",
          ],
          correctIndex: 0,
          explanation:
            "Au-delà de ~8 %, la voix s'étire audiblement — sauf à jouer le moitié/double temps, très musical.",
        },
        {
          question: "Quelle compatibilité de tonalité vise-t-on en priorité ?",
          options: [
            "Même case Camelot ou relative, ±1 acceptable avec vérification",
            "Des clés opposées sur la roue pour le contraste",
            "La tonalité n'a aucune importance pour une voix",
            "Toujours +2 (energy boost)",
          ],
          correctIndex: 0,
          explanation:
            "Une voix est l'élément le plus mélodique qui soit : la compatibilité de clé est encore plus critique qu'en mix classique.",
        },
        {
          question: "Quel type d'instrumental accueille le mieux une acapella ?",
          options: [
            "Un instru « ouvert » : groove fort, mélodie discrète",
            "Un instru saturé de mélodies et de voix",
            "Un morceau avec sa propre voix",
            "N'importe lequel",
          ],
          correctIndex: 0,
          explanation:
            "La voix a besoin d'espace dans le spectre : un instru chargé entre en compétition avec elle.",
        },
      ],
    },
    // ============================================================ 3
    {
      title: "Préparer les fichiers : qualité, calage, repères",
      duration: 15,
      content: `Un mashup propre commence par des fichiers propres. Cette leçon prépare ta matière première comme en studio.

## La qualité audio d'abord

- Vise des sources en **WAV/FLAC ou MP3 320 kbps** minimum. Une acapella en 128 kbps s'entendra TRÈS vite une fois posée en avant du mix.
- Méfie-toi des acapellas « DIY » extraites par IA de fichiers déjà compressés : les artefacts (voix métallique, « gargouillis ») se cumulent. *La Séparation de stems de DeckLab donne de bons résultats sur des fichiers sources de qualité — garbage in, garbage out.*
- Normalise les niveaux si besoin (outil Normalisation DeckLab) pour partir de fichiers comparables.

## Nettoyer l'acapella

- **Supprime les silences inutiles** en début de fichier : le fichier doit démarrer à un endroit MUSICALEMENT identifiable (premier mot d'un couplet ou d'un refrain).
- Repère les sections : couplet 1, refrain, couplet 2, pont… Note leurs timings. Un mashup n'utilise souvent QUE le refrain ou qu'un couplet + refrain.
- Si l'acapella contient des chœurs/adlibs isolés, note-les aussi : parfaits pour teaser la voix avant son vrai départ.

## Caler les grilles

Dans ton logiciel DJ (méthode live) ou ton éditeur (méthode studio) :

1. Vérifie la grille de l'instrumental (temps forts bien posés).
2. Pose la grille de l'acapella : les acapellas étant sans batterie, l'analyse automatique se trompe souvent — cale la grille À LA MAIN sur le débit de la voix (le premier temps du premier mot fort).
3. Pose des **points cue** : début du couplet, début du refrain, fin de section. En live, ces cue seront tes gâchettes.

## L'alignement structurel

Les phrases de 32 temps (cours « Les bases ») valent aussi ici : le refrain de l'acapella doit tomber sur un début de phrase de l'instru — idéalement sur SA section forte (après le drop). Note sur papier le plan : « Instru seul 32 temps → couplet voix 32 temps → refrain voix sur section forte 32 temps → … ».

## Exercice de la leçon

Prépare ton couple : fichiers de qualité vérifiée, acapella nettoyée et sectionnée, grilles calées, cue posés, plan structurel écrit sur papier. Ce plan est littéralement la partition de ta leçon suivante.`,
      quiz: [
        {
          question: "Pourquoi la grille d'une acapella doit-elle souvent être calée à la main ?",
          options: [
            "Sans batterie, l'analyse automatique se trompe fréquemment",
            "Parce que les acapellas n'ont pas de tempo",
            "Pour gagner du temps",
            "C'est faux, l'analyse est toujours fiable",
          ],
          correctIndex: 0,
          explanation:
            "Les algorithmes s'appuient surtout sur les percussions : une voix seule les met en difficulté.",
        },
        {
          question: "Quel principe guide l'alignement voix/instru ?",
          options: [
            "Le refrain de la voix tombe sur un début de phrase de la section forte de l'instru",
            "La voix démarre n'importe où",
            "L'instru doit s'arrêter quand la voix chante",
            "On aligne les fins de fichiers",
          ],
          correctIndex: 0,
          explanation:
            "Les structures par phrases de 32 temps s'appliquent au mashup comme au mix : le refrain mérite la section forte.",
        },
        {
          question: "Que signifie « garbage in, garbage out » pour une acapella IA ?",
          options: [
            "Une source de mauvaise qualité donne une extraction pleine d'artefacts",
            "L'IA améliore toujours la qualité",
            "Il faut jeter toutes les acapellas IA",
            "Les artefacts disparaissent au mix",
          ],
          correctIndex: 0,
          explanation:
            "La séparation de sources amplifie les défauts du fichier d'origine : partir d'un fichier propre est décisif.",
        },
      ],
    },
    // ============================================================ 4
    {
      title: "Méthode live : le mashup sur deux decks",
      duration: 18,
      content: `Première méthode d'assemblage : tout en direct, sur ton matériel DJ. Avantages : zéro logiciel en plus, spontanéité, et une compétence réutilisable dans tous tes sets.

## La configuration

- **Deck A : l'instrumental** — c'est lui le « sol », il joue en continu.
- **Deck B : l'acapella** — elle entre et sort, pilotée aux points cue posés en leçon 3.
- Tempo : les deux au MÊME BPM (acapella time-stretchée, keylock actif).
- EQ du deck B : les acapellas DIY gardent parfois des résidus de musique — un low cut (graves coupés) sur la voix nettoie et évite tout conflit avec les basses de l'instru.

## Le déroulé type

1. **Installe l'instru** : 16-32 temps seuls, la piste s'approprie le groove.
2. **Teaser la voix** (optionnel mais redoutable) : lance un adlib ou une bribe de refrain 4 temps, coupe. Le public reconnaît… et attend.
3. **Entrée du couplet** : lance le cue « couplet » PILE sur un début de phrase de l'instru. Ajuste le fader de voix : la voix doit flotter AU-DESSUS de l'instru, intelligible sans crier.
4. **Le refrain sur la section forte** : ton plan structurel (leçon 3) sert maintenant — refrain + drop ensemble = le moment que tout le monde filme.
5. **Sortie propre** : fin de section de la voix → coupe (fader ou écho court) → l'instru continue, ou transition vers le morceau suivant.

## Les pièges du live

- **La voix en retard d'un temps** : lancé réactif au lieu d'anticipé (cf. cours Beatmatching) — répète le lancer au cue.
- **La voix noyée** : monte la voix, ou baisse les MIDS de l'instru (c'est là que la voix vit), plutôt que de tout pousser.
- **L'acapella qui dérive** : certaines voix enregistrées « humainement » bougent autour du tempo. Garde une main sur la jog du deck B et recale par micro-poussées, comme en beatmatching.

## Pourquoi cette méthode rend meilleur

Poser une acapella en live, c'est du beatmatching + du phrasé + de l'EQ simultanés : l'exercice de synthèse ultime. Même si tu finis par préférer la méthode studio, le live t'aura appris à ENTENDRE ton mashup.

## Exercice de la leçon

Réalise ton mashup en live, en entier, 5 fois. Enregistre la cinquième. Critères : voix lancée pile sur les phrases, intelligible, jamais noyée, sortie propre. Garde l'enregistrement : tu le compareras au résultat studio de la leçon suivante.`,
      quiz: [
        {
          question: "Quel réglage EQ applique-t-on presque toujours à l'acapella ?",
          options: [
            "Un low cut (graves coupés) pour nettoyer et éviter le conflit de basses",
            "Un boost de graves pour le poids",
            "Un kill des médiums",
            "Aucun réglage, jamais",
          ],
          correctIndex: 0,
          explanation:
            "La voix ne vit pas dans les graves : les couper élimine les résidus et laisse les basses de l'instru seules maîtresses.",
        },
        {
          question: "Si la voix est noyée dans l'instru, quel est le bon réflexe ?",
          options: [
            "Baisser les mids de l'instru (ou monter la voix) — pas tout pousser",
            "Monter le volume master",
            "Couper les aigus de la voix",
            "Accélérer le tempo",
          ],
          correctIndex: 0,
          explanation:
            "Voix et mélodies de l'instru se disputent les médiums : libérer cette bande rend la voix intelligible sans forcer.",
        },
        {
          question: "Pourquoi « teaser » la voix avant son vrai départ ?",
          options: [
            "Le public reconnaît la voix et l'attente décuple l'impact du vrai départ",
            "Pour vérifier que le fichier fonctionne",
            "Pour remplir un silence",
            "C'est une erreur à éviter",
          ],
          correctIndex: 0,
          explanation:
            "Une bribe de refrain lancée puis coupée crée l'anticipation — un ressort dramatique classique du DJing.",
        },
      ],
    },
    // ============================================================ 5
    {
      title: "Méthode studio : l'assemblage propre dans un éditeur",
      duration: 17,
      content: `Deuxième méthode : construire le mashup UNE fois, proprement, dans un éditeur audio — pour obtenir un fichier final prêt à jouer dans n'importe quel set.

## L'outillage minimal

N'importe quel éditeur multipiste fait l'affaire, y compris gratuit (éditeurs libres, versions d'essai de DAW, éditeurs en ligne). Il te faut seulement : deux pistes audio, le time-stretch, le réglage de gain par piste, et des fondus.

## Le montage pas à pas

1. **Projet au BPM de l'instrumental.** Importe l'instru sur la piste 1 : il doit se caler naturellement sur la grille du projet (sinon, ajuste le point de départ).
2. **Importe l'acapella** sur la piste 2 et time-stretche-la au BPM du projet (mode « voix » ou « élastique » du logiciel si disponible — meilleure qualité sur la voix).
3. **Aligne les sections selon ton plan papier** (leçon 3) : couplet sur section calme, refrain sur section forte. Travaille PAR BLOCS de 32 temps — déplace des sections entières, pas des syllabes.
4. **Les niveaux** : voix environ 2-3 dB au-dessus de la sensation « noyée ». Fais le test du couloir : si tu t'éloignes de tes enceintes, tu dois encore comprendre les paroles.
5. **Les EQ** : low cut sur la voix (comme en live) ; si l'instru a un passage très mélodique sous le refrain, baisse ses médiums de 1-2 dB à cet endroit seulement (automation).
6. **Les coutures** : micro-fondus (quelques millisecondes) à chaque début/fin de bloc de voix pour éviter les clics ; un écho discret sur le DERNIER mot d'une section fait une sortie élégante.

## L'export

- **Format : WAV 16 bits / 44,1 kHz** (ton format de jeu universel). Garde aussi le projet !
- **Niveau : ne touche pas au rouge.** Pic à -1 dBFS max ; vérifie avec l'outil Analyse de loudness de DeckLab.
- **Nomme proprement** : « Artiste A vs Artiste B - Titre (TonNom Mashup) » + BPM + clé dans les tags. Ton futur toi en cabine te remerciera.

## Studio ou live : lequel choisir ?

Les deux. Le studio fige une version parfaite et répétable ; le live permet d'adapter (couper le 2e couplet si la piste s'impatiente…). Beaucoup de DJs construisent en studio puis gardent l'acapella SÉPARÉE sur un deck pour la rejouer par-dessus d'autres instrus en soirée.

## Exercice de la leçon

Monte ton mashup en studio selon le pas-à-pas, exporte-le, et compare-le à ton enregistrement live de la leçon 4, à volume égal. Note ce que chaque version fait mieux. Puis joue le fichier final DANS un mini-set entre deux autres morceaux : un mashup se juge en contexte, jamais isolé.`,
      quiz: [
        {
          question: "Comment travaille-t-on l'alignement de la voix dans l'éditeur ?",
          options: [
            "Par blocs de 32 temps, en suivant le plan structurel écrit",
            "Syllabe par syllabe dès le départ",
            "Au hasard jusqu'à ce que ça sonne",
            "On ne peut pas déplacer la voix",
          ],
          correctIndex: 0,
          explanation:
            "La structure par phrases reste la boussole : on pose des sections entières aux bons endroits avant tout micro-ajustement.",
        },
        {
          question: "Quel est le « test du couloir » ?",
          options: [
            "S'éloigner des enceintes : les paroles doivent rester compréhensibles",
            "Jouer le mashup dans un couloir pour la réverbération",
            "Tester le fichier sur un téléphone",
            "Danser en écoutant",
          ],
          correctIndex: 0,
          explanation:
            "L'intelligibilité à distance est un excellent juge du niveau de la voix dans le mix.",
        },
        {
          question: "Quel format et quel niveau d'export vise-t-on ?",
          options: [
            "WAV 16 bits / 44,1 kHz, pic maximum vers -1 dBFS",
            "MP3 128 kbps, pic à 0 dBFS pile",
            "N'importe quel format, le plus fort possible",
            "Un fichier vidéo",
          ],
          correctIndex: 0,
          explanation:
            "WAV 44,1/16 est lisible partout ; la marge d'un dB évite l'écrêtage sur les systèmes de diffusion.",
        },
      ],
    },
    // ============================================================ 6
    {
      title: "Montées vocales, drops et intégration dans tes sets",
      duration: 15,
      content: `Dernière leçon : transformer un assemblage correct en ARME de piste de danse, et l'intégrer intelligemment à tes sets.

## Construire la montée vocale

Le moment le plus fort d'un mashup est l'arrivée du refrain sur la section forte. Tout ce qui précède doit la PRÉPARER :

- **L'instru s'allège avant le refrain** : utilise le break naturel de l'instru, ou crée-le (filtre high-pass progressif, retrait des graves en automation).
- **La voix monte en tension** : fin de couplet, éventuellement doublée d'un écho croissant sur les derniers mots.
- **Le silence qui tue** (optionnel, à doser) : 1 ou 2 temps de silence TOTAL juste avant le drop + refrain. L'impact est décuplé — réserve-le au moment clé.
- **Drop + refrain ensemble** : si ton calage structurel est bon (leçons 3-5), c'est automatique. C'est LA récompense de toute la préparation.

## Les finitions qui font « pro »

- Une **réverb courte** discrète sur la voix l'assoit dans l'instru (au lieu de flotter « par-dessus »).
- Un **écho sur le dernier mot** de chaque section signe les sorties.
- **Varier la deuxième occurrence** : au 2e refrain, ajoute les adlibs, ou coupe l'instru 4 temps sous la voix seule — la répétition exacte ennuie, la variation relance.

## Intégrer le mashup au set

- **Le placement** : un mashup est un MOMENT FORT — place-le comme tel (après une montée, à un pic d'énergie), pas en fond de warm-up.
- **L'entrée** : mixe l'instru de ton mashup comme un morceau normal ; la voix surprend ensuite. L'effet « mais c'est… ?! » est maximal quand le public ne l'a pas vu venir.
- **La fréquence** : 1 ou 2 mashups par set. C'est une épice (comme les filtres !) : l'abus tue l'effet.
- **La rotation** : garde une petite réserve de mashups personnels et renouvelle-les : c'est une signature qui te distingue de tous les DJs qui jouent les mêmes titres.

## Pour aller plus loin

La suite logique : le cours « Mixer tous les styles » (poser tes mashups dans des sets multi-genres) et les outils DeckLab — Séparation de stems pour créer tes acapellas de travail, Mashup Finder (module à venir) pour trouver des couples compatibles automatiquement.

## Exercice final

Produis un DEUXIÈME mashup en appliquant tout le cours (choix, préparation, montage, montée vocale, finitions), en moitié moins de temps que le premier. Puis joue tes deux mashups dans un set enregistré de 30 minutes, aux bons placements. Si quelqu'un te demande « c'est quoi cette version ?! » — mission accomplie.`,
      quiz: [
        {
          question: "Comment prépare-t-on l'arrivée du refrain d'un mashup ?",
          options: [
            "Instru allégé + tension vocale croissante, éventuellement un court silence avant le drop",
            "En montant tout le volume progressivement",
            "En coupant la voix pendant 32 temps",
            "Aucune préparation nécessaire",
          ],
          correctIndex: 0,
          explanation:
            "Le manque crée l'impact : on allège avant pour frapper fort au moment refrain + drop.",
        },
        {
          question: "Combien de mashups par set pour un effet maximal ?",
          options: [
            "1 ou 2, placés aux moments forts",
            "Un sur deux morceaux",
            "Uniquement des mashups",
            "Zéro, c'est démodé",
          ],
          correctIndex: 0,
          explanation:
            "Le mashup est un ressort de surprise : sa rareté fait sa valeur.",
        },
        {
          question: "Pourquoi varier la deuxième occurrence du refrain ?",
          options: [
            "La répétition exacte ennuie ; une variation (adlibs, coupure d'instru) relance l'attention",
            "Pour rallonger le fichier",
            "Parce que la première est toujours ratée",
            "Pour économiser la voix",
          ],
          correctIndex: 0,
          explanation:
            "Adlibs ajoutés ou voix a cappella 4 temps : la variation transforme la redite en deuxième climax.",
        },
      ],
    },
  ],
};

export default courseData;
