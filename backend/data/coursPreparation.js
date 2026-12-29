// backend/data/coursPreparation.js — cours « Préparer sa musique comme un
// pro » : digging, bibliothèque, cue points, grilles, playlists, clé USB.
// Contenu original DeckLab (DEC-076).

const courseData = {
  title: "Préparer sa musique comme un pro",
  slug: "preparer-sa-musique-comme-un-pro",
  description:
    "Un set réussi se gagne AVANT la soirée : trouver les bons morceaux, construire une bibliothèque propre, poser ses cue points, vérifier ses grilles et préparer une clé USB à toute épreuve. Le cours le moins glamour et le plus rentable de ta progression.",
  level: "beginner",
  language: "fr",
  status: "published",
  lessons: [
    // ============================================================ 1
    {
      title: "La préparation, c'est 80 % du set",
      duration: 10,
      content: `Deux DJs de même niveau technique : l'un prépare, l'autre improvise sur une bibliothèque en vrac. Devine lequel fait danser toute la nuit.

## Ce que « préparer » veut vraiment dire

Préparer, ce n'est pas écrire une tracklist figée qu'on déroule (ça, c'est une playlist Spotify). C'est :

1. **Connaître ses morceaux** : savoir où est l'intro, quand arrive le break, si le drop est doux ou brutal.
2. **Pouvoir les retrouver en 10 secondes** : par style, par énergie, par BPM, par moment de soirée.
3. **Avoir balisé le terrain** : cue points posés, grilles vérifiées, boucles de secours prêtes.

Derrière les platines, chaque seconde passée à CHERCHER est une seconde volée à ÉCOUTER la piste et le public.

## Le cycle de préparation hebdomadaire

Les DJs organisés tournent sur un rituel :

- **Digging** (30-60 min) : chasser de nouveaux morceaux.
- **Tri** (15 min) : première écoute rapide, on garde ou on jette — pas de « peut-être » qui s'accumulent.
- **Préparation** (30 min) : tags, cue points, grille, rangement dans les bonnes playlists.

Une heure et demie par semaine. C'est ce rythme régulier, pas les marathons de veille de soirée, qui construit une bibliothèque d'arme de guerre.

## L'erreur fondatrice à éviter

Le dossier « Téléchargements » avec 3 000 fichiers non triés, dont la moitié en double et un quart mal nommés. Chaque semaine de laisser-aller rend le rattrapage plus pénible — le Library Manager de DeckLab t'aidera à assainir l'existant, mais la discipline hebdomadaire est la vraie solution.

## Exercice de la leçon

Bloque dès maintenant un créneau récurrent de 90 minutes dans ta semaine (agenda, alarme, ce que tu veux). C'est ton rendez-vous de préparation. Les leçons suivantes le rempliront.`,
      quiz: [
        {
          question: "Que signifie « préparer sa musique » pour un DJ ?",
          options: [
            "Connaître, retrouver vite et baliser ses morceaux (cues, grilles, playlists)",
            "Écrire une tracklist figée et la dérouler",
            "Télécharger le plus de morceaux possible",
            "Trier une fois par an avant une grosse date",
          ],
          correctIndex: 0,
          explanation:
            "La préparation rend les morceaux DISPONIBLES à l'instinct — elle ne fige pas le set.",
        },
        {
          question: "Quel rythme de préparation construit la meilleure bibliothèque ?",
          options: [
            "Un rituel hebdomadaire court et régulier",
            "Un marathon la veille de chaque soirée",
            "Une grosse session par an",
            "Aucun : l'improvisation totale",
          ],
          correctIndex: 0,
          explanation:
            "90 minutes par semaine battent tous les rattrapages de dernière minute.",
        },
        {
          question: "Pourquoi le tri doit-il éviter les « peut-être » ?",
          options: [
            "Les « peut-être » s'accumulent en bibliothèque morte qu'on re-trie sans fin",
            "Les fichiers « peut-être » prennent plus de place disque",
            "Les logiciels DJ les refusent",
            "C'est une règle des clubs",
          ],
          correctIndex: 0,
          explanation:
            "On garde ou on jette : une bibliothèque vivante ne contient que des morceaux qu'on jouerait.",
        },
      ],
    },
    // ============================================================ 2
    {
      title: "Digging : où et comment trouver TES morceaux",
      duration: 15,
      content: `Le digging — la chasse aux morceaux — est ce qui différencie ta sélection de celle du DJ d'à côté. Si vous achetez tous le top 10 Beatport du mois, vous jouez tous le même set.

## Les sources, par profil

- **Boutiques spécialisées** (Beatport, Traxsource, Bandcamp, Juno) : la base pour la musique électronique. Bandcamp mérite une mention : les artistes y gagnent le plus, et on y trouve des pépites introuvables ailleurs.
- **Record pools** (abonnements pour DJs) : efficaces pour l'open format et les versions DJ (intro edits, clean edits) — moins pour se démarquer.
- **Téléchargements officiels gratuits** : remixes et bootlegs offerts par les artistes eux-mêmes — c'est exactement ce que recense le module Music Discovery de DeckLab.
- **Labels et artistes suivis** : LA méthode des sélecteurs. Trouve 10 labels dont tu aimes 80 % des sorties, suis-les, écoute chaque sortie. Dix bons labels valent mille heures de recherche aléatoire.

## La technique du fil remonté

Chaque morceau que tu adores est une porte : qui l'a produit ? Sur quel label ? Qui l'a remixé ? Que jouent les DJs qui le jouent ? Remonte les crédits comme une enquête — une heure de fil remonté rapporte plus que trois heures de parcours de nouveautés.

## Écouter comme un DJ (pas comme un auditeur)

En écoute de digging, pose-toi des questions de MÉTIER :
- L'intro est-elle mixable (combien de temps avant le premier élément fort) ?
- Où ce morceau vit-il dans une soirée : warm-up, peak, descente ?
- Avec quoi de ma bibliothèque s'enchaîne-t-il naturellement ?

Un morceau génial à écouter mais impossible à mixer et sans place dans tes soirées… n'est pas un morceau pour TA bibliothèque.

## La qualité des fichiers : non négociable

MP3 320 kbps minimum, WAV/FLAC/AIFF idéalement pour le club. Un MP3 de 128 kbps trouvé sur un site douteux sonnera PLAT sur une sono — les aigus grésillent, les graves s'écrasent. Et achète ta musique : c'est le travail des artistes qui font ton set.

## Exercice de la leçon

Prends ton morceau préféré du moment et remonte le fil : label, producteur, remixeurs, trois autres sorties du même label. Objectif : 5 morceaux ajoutés à ta liste d'écoute depuis UNE seule porte d'entrée.`,
      quiz: [
        {
          question: "Quelle est la méthode de digging la plus efficace sur la durée ?",
          options: [
            "Suivre une dizaine de labels dont on aime la majorité des sorties",
            "Acheter le top 10 général chaque mois",
            "Télécharger des packs anonymes de 500 titres",
            "Attendre les suggestions automatiques",
          ],
          correctIndex: 0,
          explanation:
            "Les labels sont des filtres de qualité constants — le cœur de la méthode des sélecteurs.",
        },
        {
          question: "Qu'est-ce qu'« écouter comme un DJ » pendant le digging ?",
          options: [
            "Évaluer l'intro mixable, le moment de soirée et les enchaînements possibles",
            "Écouter uniquement le refrain",
            "Vérifier le nombre de streams",
            "Écouter à volume maximal",
          ],
          correctIndex: 0,
          explanation:
            "Le DJ évalue l'usage du morceau dans un set, pas seulement son plaisir d'écoute.",
        },
        {
          question: "Quelle qualité de fichier minimum pour jouer en club ?",
          options: [
            "MP3 320 kbps (idéalement WAV/FLAC/AIFF)",
            "MP3 128 kbps",
            "N'importe quel fichier YouTube converti",
            "La qualité n'a pas d'importance sur une bonne sono",
          ],
          correctIndex: 0,
          explanation:
            "La sono de club révèle impitoyablement les fichiers compressés de mauvaise qualité.",
        },
      ],
    },
    // ============================================================ 3
    {
      title: "Bibliothèque : structure de dossiers et nommage",
      duration: 13,
      content: `Ta bibliothèque est ton instrument autant que tes platines. Cette leçon pose la structure qui t'évitera le chaos pour les dix prochaines années.

## Le principe : UN point d'entrée, UNE convention

Tous tes morceaux de DJ vivent dans UN dossier racine (ex. : \`Musique DJ/\`), sauvegardé, et organisé selon UNE convention que tu respectes toujours. Laquelle ? Les deux écoles qui marchent :

1. **Par style** : \`Musique DJ/House/\`, \`Musique DJ/Techno/\`, \`Musique DJ/Hip-Hop/\`… Simple, intuitif, parfait pour commencer. Limite : les morceaux inclassables.
2. **Par date d'ajout** : \`Musique DJ/2026-12/\`… Les playlists du logiciel DJ font le classement par style. Avantage : zéro hésitation au rangement ; c'est le logiciel qui organise.

Peu importe le choix : la CONSTANCE compte plus que le système.

## Le nommage des fichiers

Convention robuste : \`Artiste - Titre (Version).ext\`

- \`Jacques Dubois - Minuit Boulevard (Extended Mix).mp3\` ✅
- \`track_final_V2_master(1).mp3\` ❌

Pourquoi c'est vital : en soirée, la recherche du logiciel cherche dans les noms et les tags. Un fichier mal nommé est un morceau PERDU au moment où tu en as besoin. Le Library Manager de DeckLab génère les suggestions de renommage depuis les tags — mais la discipline à l'entrée évite le nettoyage.

## Les tags : le nommage ne suffit pas

Les logiciels DJ s'appuient sur les métadonnées (tags ID3) plus que sur les noms de fichiers. Les champs qui comptent :

- **Artiste / Titre** : exacts, sans « feat » fantaisistes.
- **Genre** : TA nomenclature, courte et constante (8-12 genres maximum — « Deep House » et « deep-house » sont deux genres différents pour la machine !).
- **Commentaire** : le champ libre du DJ — énergie (1-5), moment (warm/peak/close), mots-clés perso.

## La règle de l'entonnoir

Rien n'entre dans \`Musique DJ/\` sans passer le rituel : renommé, taggé, écouté. Un dossier \`_SAS/\` (sas d'entrée) accueille les téléchargements bruts ; le rituel hebdomadaire le vide. Le SAS peut être en désordre — jamais la bibliothèque.

## Exercice de la leçon

Crée ta structure : dossier racine, convention choisie, dossier \`_SAS/\`, et liste TES 8-12 genres officiels (écris-les quelque part — c'est ta nomenclature à vie). Passe ensuite 5 fichiers du SAS par le rituel complet.`,
      quiz: [
        {
          question: "Quelle convention de nommage de fichier est la plus robuste ?",
          options: [
            "Artiste - Titre (Version).ext",
            "track_final_V2(1).mp3",
            "La date suivie d'un numéro",
            "Le nom d'origine du téléchargement",
          ],
          correctIndex: 0,
          explanation:
            "Un nom structuré rend le morceau retrouvable en recherche live — l'inverse le fait disparaître.",
        },
        {
          question: "Pourquoi limiter sa liste de genres à 8-12 entrées constantes ?",
          options: [
            "La machine traite « Deep House » et « deep-house » comme deux genres : la constance rend le tri fiable",
            "Les logiciels DJ n'acceptent que 12 genres",
            "Les genres supplémentaires sont payants",
            "Pour économiser de l'espace disque",
          ],
          correctIndex: 0,
          explanation:
            "Une nomenclature courte et constante transforme le champ Genre en vrai outil de tri.",
        },
        {
          question: "À quoi sert le dossier _SAS ?",
          options: [
            "Accueillir les téléchargements bruts avant le rituel de préparation",
            "Stocker les doublons",
            "Sauvegarder la bibliothèque",
            "Ranger les morceaux rejetés",
          ],
          correctIndex: 0,
          explanation:
            "Le SAS isole le désordre entrant : la bibliothèque principale ne reçoit que des fichiers préparés.",
        },
      ],
    },
    // ============================================================ 4
    {
      title: "Cue points : baliser chaque morceau en 90 secondes",
      duration: 15,
      content: `Les cue points (points de repère) sont tes marque-pages dans chaque morceau. Bien posés, ils te permettent de lancer, relancer et improviser sans jamais chercher.

## Le système de cue standardisé

Le secret n'est pas de poser BEAUCOUP de cues, mais de poser TOUJOURS LES MÊMES. Système de référence (adapte, puis fige) :

- **Cue A (ou 1) — le départ mix** : premier temps utilisable pour entrer dans le morceau (souvent le tout début de l'intro).
- **Cue B (2) — le premier élément fort** : l'arrivée de la mélodie principale, du vocal ou du thème. C'est souvent LÀ qu'on veut que le public découvre le morceau.
- **Cue C (3) — le break** : le début de la descente centrale.
- **Cue D (4) — le drop/refrain principal** : pour les relances d'urgence et les routines.

Quatre cues, toujours au même endroit logique : ta main les trouve sans réfléchir, sur n'importe quel morceau, même ajouté la veille.

## Pourquoi la standardisation change tout

En plein set, tu n'as pas le temps de te demander « c'est quoi déjà le pad 3 sur ce morceau ? ». Si le pad 3 est TOUJOURS le break, tu improvises en confiance : sauter au break, boucler l'intro, relancer au drop — sur tout ton catalogue.

## La pose en 90 secondes chrono

Pour chaque nouveau morceau, pendant le rituel hebdo :
1. Survole la waveform : l'œil repère l'intro, les montées, le break, le drop (les formes parlent).
2. Pose A au départ, B au premier élément fort, C au break, D au drop.
3. Vérifie que A et B tombent sur le PREMIER temps d'une phrase (écoute 2 secondes à chaque pose).

Avec l'habitude : 90 secondes par morceau. Dix morceaux préparés = 15 minutes.

## Cues et couleurs

Si ton logiciel colore les cues, utilise un code constant (ex. : vert = départ, bleu = élément fort, orange = break, rouge = drop). En cabine sombre à 2 h du matin, la couleur se lit plus vite que la position.

## Exercice de la leçon

Balise 10 morceaux avec le système A/B/C/D chronométré. Puis teste : charge un des morceaux et, sans regarder la waveform, saute de cue en cue. Si chaque saut t'emmène exactement où tu l'attendais, ton système fonctionne.`,
      quiz: [
        {
          question: "Quel est le vrai secret d'un bon système de cue points ?",
          options: [
            "Poser toujours LES MÊMES cues logiques au même emplacement sur chaque morceau",
            "Poser le maximum de cues possible",
            "Laisser le logiciel les poser automatiquement sans vérifier",
            "Des cues différents selon l'humeur",
          ],
          correctIndex: 0,
          explanation:
            "La standardisation permet d'improviser sans réfléchir sur tout le catalogue.",
        },
        {
          question: "Où doit tomber le cue « départ mix » (A) ?",
          options: [
            "Sur le premier temps utilisable pour entrer dans le morceau",
            "Au milieu du drop",
            "Sur la dernière seconde",
            "N'importe où, il sera déplacé en live",
          ],
          correctIndex: 0,
          explanation:
            "Le cue A est le point d'entrée standard : premier temps d'une phrase, en début d'intro.",
        },
        {
          question: "Pourquoi utiliser un code couleur constant pour les cues ?",
          options: [
            "En cabine sombre, la couleur se lit plus vite que la position",
            "Les couleurs modifient le son",
            "C'est exigé par les clubs",
            "Pour rendre la waveform décorative",
          ],
          correctIndex: 0,
          explanation:
            "Vert = départ, rouge = drop… l'œil identifie la fonction instantanément, même à 2 h du matin.",
        },
      ],
    },
    // ============================================================ 5
    {
      title: "Beatgrids : vérifier et corriger les grilles",
      duration: 14,
      content: `La grille (beatgrid) est la carte rythmique que ton logiciel pose sur chaque morceau : c'est elle qui pilote le SYNC, les boucles automatiques, les Beat FX synchronisés et le quantize. Une grille fausse, et TOUT ce qui s'appuie dessus déraille.

## Pourquoi les grilles se trompent

L'analyse automatique est fiable sur la musique électronique récente (tempo stable, kick clair) et fragile sur :
- Les morceaux ENREGISTRÉS LIVE ou anciens (tempo humain qui fluctue).
- Les intros sans percussion (la grille démarre au hasard).
- Les tempos ambigus (le logiciel détecte 85 au lieu de 170, ou double un 70 en 140).
- Certains breaks qui font « décrocher » l'analyse.

## Le contrôle en 10 secondes

Pendant le rituel hebdo, pour chaque morceau : active le métronome du logiciel (ou écoute le clic de la grille) et lance la lecture à trois endroits — début, milieu, drop. Le clic tombe sur le kick ? Grille bonne. Il flotte ou dérive ? Correction.

## Corriger une grille, dans l'ordre

1. **Le BPM est-il le bon ?** 85 au lieu de 170 : double-le (bouton ×2 ou /2). C'est l'erreur la plus courante et la plus simple.
2. **Le premier beat est-il bien placé ?** Décale le marqueur de départ (downbeat) sur le VRAI premier temps — zoom sur la waveform, le transitoire du kick se voit.
3. **La grille dérive sur la longueur ?** Morceau à tempo non constant : utilise la grille dynamique/élastique si ton logiciel la propose, ou accepte que ce morceau se mixe À L'OREILLE (et note-le dans le commentaire : « grille KO »).

## Grille fausse assumée ≠ morceau interdit

Un live de 1978 au tempo vivant peut être un moment magnifique de ton set — il se mixe à la main, voilà tout. L'important est de SAVOIR que sa grille est fausse avant d'appuyer sur SYNC devant 300 personnes.

## Exercice de la leçon

Passe 20 morceaux au contrôle « métronome 3 points ». Statistiquement, tu trouveras 2 à 4 grilles fausses : corrige-les (double BPM, downbeat replacé) et note les incorrigibles dans le champ commentaire.`,
      quiz: [
        {
          question: "Quel contrôle rapide valide une beatgrid ?",
          options: [
            "Écouter le clic du métronome à trois endroits du morceau (début, milieu, drop)",
            "Vérifier que le BPM affiché est un nombre entier",
            "Regarder la couleur de la waveform",
            "Lancer le SYNC et voir si ça plante",
          ],
          correctIndex: 0,
          explanation:
            "Si le clic tombe sur le kick aux trois points, la grille est bonne sur toute la longueur.",
        },
        {
          question: "Le logiciel affiche 85 BPM pour un morceau de drum & bass : que faire ?",
          options: [
            "Doubler le BPM (bouton ×2) — erreur de détection classique",
            "Supprimer le morceau",
            "Baisser le pitch de moitié",
            "Reposer tous les cue points",
          ],
          correctIndex: 0,
          explanation:
            "La détection à l'octave inférieure (moitié du tempo réel) se corrige en un clic.",
        },
        {
          question: "Que faire d'un morceau live dont le tempo fluctue trop pour une grille fixe ?",
          options: [
            "Le garder, le mixer à l'oreille, et noter « grille KO » dans le commentaire",
            "Le bannir de la bibliothèque",
            "Forcer le SYNC quand même",
            "Le convertir en MP3 128 kbps",
          ],
          correctIndex: 0,
          explanation:
            "Un morceau à grille fausse reste jouable — à condition de le savoir et de prévoir un mix manuel.",
        },
      ],
    },
    // ============================================================ 6
    {
      title: "Playlists intelligentes : organiser par énergie et par moment",
      duration: 14,
      content: `Les dossiers rangent les fichiers ; les playlists rangent les IDÉES. C'est dans tes playlists que se prépare la vraie matière d'un set.

## Les trois familles de playlists

1. **Les crates par moment de soirée** : \`Warm-up\`, \`Build\`, \`Peak time\`, \`Descente/Closing\`. Le même morceau house peut vivre dans Warm-up chez l'un et Peak chez l'autre — c'est TA lecture qui compte.
2. **Les crates par énergie** (1 à 5) : transversales aux styles. En soirée, la question n'est jamais « quel genre jouer ? » mais « plus d'énergie ou moins ? » — ces crates y répondent instantanément.
3. **Les crates de travail** : \`Nouveautés à tester\`, \`Prochaine soirée X\`, \`Ne marche pas\` (oui, garde la trace de ce qui a échoué — mémoire précieuse).

## Le tag d'énergie : la colonne vertébrale

Note chaque morceau de 1 (lounge, presque ambient) à 5 (bombe de peak time) dans le commentaire ou via les étoiles du logiciel. Deux règles :
- Note l'énergie RESSENTIE sur une piste de danse, pas le BPM (un 124 BPM peut être un 2, un 100 BPM peut être un 4).
- Note vite, à l'instinct, pendant le rituel. Tu ajusteras après l'avoir joué en vrai.

## Les playlists intelligentes (smart playlists)

La plupart des logiciels savent créer des playlists à règles : « Genre = House ET Énergie ≥ 4 ET ajouté < 6 mois » = ta crate « House Peak Fraîche », qui se met à jour TOUTE SEULE à chaque import bien taggé. C'est la récompense de la discipline des leçons précédentes : tague bien une fois, profite pour toujours.

## Préparer une soirée SPÉCIFIQUE

Pour chaque date : une crate \`2027-01-15 Club X\` avec 2 à 3 fois plus de morceaux que la durée du set (pour 2 h, prépare 60-90 titres). Structure interne par l'ordre de tri : les ouvertures possibles en haut, les bombes au milieu, les fins au bout. Ce n'est PAS une tracklist : c'est un terrain de jeu borné dans lequel tu improviseras.

## Exercice de la leçon

Crée tes 4 crates de moment + note l'énergie de 30 morceaux. Puis monte UNE smart playlist (si ton logiciel le permet) croisant un genre et une énergie. Charge-la : voilà ton premier rayon de bibliothèque qui se range tout seul.`,
      quiz: [
        {
          question: "Pourquoi les crates d'énergie (1-5) sont-elles si utiles en soirée ?",
          options: [
            "La vraie question en live est « plus ou moins d'énergie ? » — elles y répondent immédiatement",
            "Elles remplacent les BPM",
            "Elles trient par ordre alphabétique",
            "Elles suppriment les doublons",
          ],
          correctIndex: 0,
          explanation:
            "L'énergie est la boussole du DJ en direct, transversale aux styles et aux tempos.",
        },
        {
          question: "Combien de morceaux préparer pour un set de 2 heures ?",
          options: [
            "60 à 90 titres (2 à 3 fois la durée) — un terrain de jeu, pas une tracklist",
            "Exactement 30, dans l'ordre",
            "Toute la bibliothèque",
            "10 morceaux suffisent",
          ],
          correctIndex: 0,
          explanation:
            "La marge permet d'improviser selon la piste tout en restant dans un cadre préparé.",
        },
        {
          question: "Qu'est-ce qu'une smart playlist ?",
          options: [
            "Une playlist à règles (genre, énergie, date…) qui se met à jour automatiquement",
            "Une playlist générée par l'IA du club",
            "Une playlist partagée entre DJs",
            "Une playlist limitée à 10 titres",
          ],
          correctIndex: 0,
          explanation:
            "Bien tagger une fois permet aux playlists intelligentes de se remplir toutes seules ensuite.",
        },
      ],
    },
    // ============================================================ 7
    {
      title: "La clé USB parfaite (et le plan B)",
      duration: 13,
      content: `Le moment de vérité : transporter ta bibliothèque jusqu'aux platines du club. Une clé USB mal préparée a ruiné plus de débuts de sets que tous les bugs logiciels réunis.

## Le matériel

- **Deux clés identiques, minimum.** La règle absolue. Une clé peut mourir, tomber, rester dans la poche d'un jean. Deux clés synchronisées = zéro drame. (Les pros en ont souvent trois, dont une qui ne quitte jamais le sac.)
- **USB 3.0 de marque sérieuse**, 64-256 Go. Les clés premier prix ont des contrôleurs lents : chargement interminable des morceaux et analyses qui rament sur CDJ.
- **Format** : FAT32 ou exFAT selon les recommandations de ton écosystème — vérifie la compatibilité avec les lecteurs du club AVANT la soirée (les vieux CDJ ne lisent pas tout).

## Exporter proprement

Depuis ton logiciel (ex. Rekordbox), on EXPORTE vers la clé : les morceaux, les playlists, les cues et les grilles voyagent ensemble. Les pièges :
- Exporter la veille, pas une heure avant (l'export de 2 000 titres peut être long).
- ÉJECTER proprement la clé (une clé arrachée = base de données corrompue = clé illisible sur CDJ).
- Tester la clé sur du matériel réel quand c'est possible, au minimum ré-ouvrir l'export pour vérifier.

## Le contenu : tes crates de soirée + le fonds de sécurité

Sur la clé : la crate préparée pour la date, tes crates de moment, ET un « fonds de sécurité » — 100-200 valeurs sûres tous styles pour les imprévus (la soirée techno qui vire open format, la demande du patron, les 2 h de rab au débotté).

## Le plan B du plan B

Dans le sac du DJ prévoyant : la 2e clé, un casque de secours (ou des écouteurs), les adaptateurs (jack 3,5→6,35, RCA), et — le filet ultime — ton téléphone avec quelques morceaux et un câble mini-jack. Un set sauvé au téléphone pendant 10 minutes est une anecdote ; une soirée arrêtée est une réputation.

## Exercice de la leçon

Prépare ta clé « étalon » : exporte tes crates, éjecte proprement, re-vérifie. Puis clone-la sur la deuxième clé. Mets un rappel mensuel : « synchroniser les clés » — c'est le rituel qui sauve.`,
      quiz: [
        {
          question: "Pourquoi deux clés USB synchronisées sont-elles la règle absolue ?",
          options: [
            "Une clé peut mourir ou disparaître : la deuxième élimine le drame",
            "Les CDJ exigent deux clés pour fonctionner",
            "Pour jouer deux fois plus de morceaux",
            "Pour prêter une clé à l'autre DJ",
          ],
          correctIndex: 0,
          explanation:
            "La redondance est la seule vraie protection contre la panne matérielle en soirée.",
        },
        {
          question: "Pourquoi faut-il éjecter proprement la clé après un export ?",
          options: [
            "Une clé arrachée peut corrompre la base de données et devenir illisible sur CDJ",
            "Sinon le logiciel supprime les morceaux",
            "Pour recharger la batterie de la clé",
            "C'est purement symbolique",
          ],
          correctIndex: 0,
          explanation:
            "La corruption de la base d'export est l'une des pannes les plus fréquentes — et les plus évitables.",
        },
        {
          question: "Qu'est-ce que le « fonds de sécurité » sur la clé ?",
          options: [
            "100-200 valeurs sûres tous styles pour les imprévus de soirée",
            "Une partition chiffrée",
            "Les morceaux qu'on ne jouera jamais",
            "La sauvegarde du système d'exploitation",
          ],
          correctIndex: 0,
          explanation:
            "Changement d'ambiance, rab de 2 h, demande spéciale : le fonds de sécurité répond à tout.",
        },
      ],
    },
    // ============================================================ 8
    {
      title: "Le rituel complet : de la découverte au set, en routine",
      duration: 12,
      content: `Dernière leçon : on assemble toutes les briques en UN rituel hebdomadaire écrit noir sur blanc — puis on parle maintenance long terme.

## Le rituel hebdomadaire (90 minutes)

**Phase 1 — Digging (40 min)**
Labels suivis, Music Discovery, fils remontés. Tout atterrit dans \`_SAS/\`.

**Phase 2 — Tri (15 min)**
Écoute rapide de chaque fichier du SAS (intro → un passage fort → outro : 30 secondes par titre suffisent). Verdict binaire : garde ou poubelle.

**Phase 3 — Préparation (30 min)**
Pour chaque morceau gardé : renommage \`Artiste - Titre\`, tags (genre de TA nomenclature, énergie 1-5, commentaire), import logiciel, grille vérifiée au métronome, cues A/B/C/D posés, rangement en crates.

**Phase 4 — Hygiène (5 min)**
SAS vidé, export clés si une date approche, un œil au Library Manager DeckLab une fois par mois pour les doublons et fichiers suspects.

Écris CE rituel (adapté à toi) et affiche-le. Les 3 premières semaines demandent de la volonté ; après, c'est un réflexe aussi naturel que d'accorder un instrument.

## La maintenance de saison (1 h par trimestre)

- Purge : les morceaux jamais joués depuis un an → crate \`Archive\` (pas supprimés : archivés).
- Sauvegarde COMPLÈTE de la bibliothèque + base de données du logiciel sur un disque externe. La bibliothèque d'un DJ représente des années de travail : elle mérite la même protection que des photos de famille.
- Resynchronisation des clés USB.

## Le mot de la fin

La préparation n'est pas l'ennemie de la spontanéité — c'est son carburant. Plus ta bibliothèque est préparée, plus tu peux improviser follement en soirée : chaque idée qui te traverse l'esprit est exécutable en 10 secondes, parce que le morceau est trouvable, calé, balisé. Les DJs qui semblent les plus libres derrière les platines sont, sans exception, les mieux préparés.

## Exercice final

Exécute le rituel complet une première fois en te chronométrant, et note ton temps par phase. Objectif du mois : le rituel sous 90 minutes, et une crate de soirée complète prête à jouer. Bienvenue chez les DJs préparés.`,
      quiz: [
        {
          question: "Combien de temps faut-il pour trier un morceau au premier filtre ?",
          options: [
            "Environ 30 secondes : intro, un passage fort, outro — verdict binaire",
            "Une écoute complète de 6 minutes",
            "Trois écoutes espacées d'une semaine",
            "Le tri est automatique",
          ],
          correctIndex: 0,
          explanation:
            "Le tri rapide et binaire (garde/poubelle) empêche l'accumulation de « peut-être ».",
        },
        {
          question: "Que deviennent les morceaux jamais joués depuis un an ?",
          options: [
            "Archivés dans une crate dédiée — pas supprimés",
            "Supprimés définitivement",
            "Reconvertis en MP3",
            "Remis en haut des playlists",
          ],
          correctIndex: 0,
          explanation:
            "L'archive allège la bibliothèque vivante sans perdre des années de sélection.",
        },
        {
          question: "Quel est le lien entre préparation et improvisation ?",
          options: [
            "La préparation rend chaque idée exécutable en secondes : elle EST le carburant de la spontanéité",
            "La préparation empêche d'improviser",
            "Il n'y a aucun lien",
            "L'improvisation remplace la préparation",
          ],
          correctIndex: 0,
          explanation:
            "Les DJs les plus libres en apparence sont les mieux préparés : tout est trouvable, calé, balisé.",
        },
      ],
    },
  ],
};

export default courseData;
