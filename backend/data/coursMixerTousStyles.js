// backend/data/coursMixerTousStyles.js — cours « Mixer tous les styles » :
// adapter sa technique à chaque genre et naviguer entre eux (open format).
// Contenu original DeckLab (DEC-036).

const courseData = {
  title: "Mixer tous les styles : house, hip-hop, afro & open format",
  slug: "mixer-tous-les-styles",
  description:
    "Chaque style a ses codes de mix : les longs blends de la house, les cuts du hip-hop, l'énergie afro/dancehall, les ponts entre tempos. Apprends la technique PROPRE à chaque genre, puis l'art de l'open format : changer de style sans jamais perdre la piste.",
  level: "intermediate",
  language: "fr",
  status: "published",
  lessons: [
    // ============================================================ 1
    {
      title: "Un style = une grammaire de mix",
      duration: 13,
      content: `Mixer de la techno comme du hip-hop est aussi absurde que parler italien avec la grammaire allemande. Avant les recettes par style, comprenons POURQUOI les techniques diffèrent.

## Trois paramètres changent tout

1. **La structure des morceaux** : la house/techno offre de longues intros/outros instrumentales FAITES pour se chevaucher. Le rap et la pop ont des intros courtes et des voix quasi permanentes : presque rien à superposer proprement.
2. **La densité vocale** : deux voix simultanées = cacophonie. Plus un style est vocal, plus les transitions doivent être COURTES (voire instantanées).
3. **Le rapport du public au morceau** : en house, le public danse sur un FLUX — la transition invisible est reine. En hip-hop/open format, le public réagit au MORCEAU — l'arrivée d'un titre est un événement qu'un cut bien placé met en valeur.

## Le spectre des transitions

Range mentalement toutes les transitions sur un axe :

**Blend long (32-64 temps)** ←→ **Blend court (8-16)** ←→ **Cut / écho-out (0-2 temps)**

- Plus on va vers la gauche : flux, hypnose, discrétion. Domaine : house, techno, trance, deep.
- Plus on va vers la droite : impact, surprise, mise en valeur du morceau. Domaine : hip-hop, dancehall, open format.
- Le milieu appartient à tout le monde : pop, afro, EDM festival…

## Il n'y a pas de hiérarchie

Idée reçue tenace : le long blend serait « plus technique » que le cut. Faux : un cut PARFAITEMENT placé (bon temps, bonne énergie, bon morceau) demande une lecture et un timing impeccables. Les meilleurs open format DJs sont des horlogers.

## Exercice de la leçon

Écoute 3 sets enregistrés de styles très différents (un set house/techno, un set hip-hop, un set open format type mariage ou radio). Chronomètre 5 transitions de chaque : durée du chevauchement, outil utilisé (fader ? EQ ? effet ? cut ?). Ce relevé d'observation vaut tous les cours : les grammaires vont te sauter aux oreilles.`,
      quiz: [
        {
          question: "Pourquoi les transitions hip-hop sont-elles courtes ?",
          options: [
            "Intros courtes et voix omniprésentes : presque rien ne peut se superposer proprement",
            "Parce que les DJs hip-hop sont pressés",
            "Parce que le matériel l'impose",
            "C'est faux, elles sont toujours longues",
          ],
          correctIndex: 0,
          explanation:
            "Deux voix simultanées = cacophonie : la structure vocale du rap impose des transitions nettes.",
        },
        {
          question: "Qu'est-ce que le « spectre des transitions » ?",
          options: [
            "Un axe du blend long au cut instantané, chaque style ayant sa zone",
            "Un effet de la table de mixage",
            "La liste des BPM par style",
            "Un classement des DJs",
          ],
          correctIndex: 0,
          explanation:
            "Du flux hypnotique (blend long) à l'impact (cut) : situer chaque style sur cet axe guide la technique.",
        },
        {
          question: "Un cut est-il moins « technique » qu'un long blend ?",
          options: [
            "Non : un cut parfait exige une lecture et un timing impeccables",
            "Oui, le cut est réservé aux débutants",
            "Oui, car il ne demande aucun calage",
            "Les deux sont automatiques",
          ],
          correctIndex: 0,
          explanation:
            "Placer LE bon cut au bon seizième de temps est un art à part entière — celui des grands open format DJs.",
        },
      ],
    },
    // ============================================================ 2
    {
      title: "House, techno, trance : l'art du flux",
      duration: 16,
      content: `Les musiques électroniques « 4 à la noire » (kick sur chaque temps) sont le terrain du blend long et de l'hypnose collective. Voici leur grammaire.

## Les fondamentaux du genre

- **Tempos** : house 120-126, tech-house 124-128, techno 128-135, trance 136-142.
- **Structures** : phrases de 32 temps très strictes, intros/outros d'1 à 2 minutes conçues pour le mix.
- **L'objectif** : un FLUX continu — idéalement, le public ne sait jamais exactement quand un morceau commence ou finit.

## La transition type (32 à 64 temps)

1. Entrée du morceau B sur un début de phrase, graves coupés, pendant l'outro (ou un passage stable) de A.
2. Cohabitation LONGUE : 16-32 temps où les deux grooves tissent ensemble — c'est ici que la magie opère. Travaille les mids pour que nappes et percussions s'imbriquent sans boue.
3. Bass swap discret sur un « 1 » de phrase.
4. Sortie de A très progressive — le public ne doit pas « sentir » le départ.

## Les outils du style

- **L'EQ en continu** : en house/techno, les mains vivent sur les EQ — micro-ajustements permanents pendant toute la cohabitation, pas seulement au swap.
- **Les breaks comme alliés** : mixer PENDANT le break de A (quand le kick disparaît) permet d'installer B et de faire tomber SON drop à la place de celui de A — le « remplacement de drop », transition souveraine du genre (travaillée en détail dans le cours Enchaînements).
- **La boucle de secours** : une boucle de 4/8 temps sur l'outro de A l'allonge à volonté si B n'est pas prêt — le filet de sécurité du blend long.

## Les fautes de goût du genre

- Cut sec sans raison au milieu d'un flux (brutal, sauf intention).
- Enchaîner les morceaux toutes les 90 secondes : le genre respire sur la LONGUEUR (laisser vivre 3-5 minutes).
- Sur-filtrer chaque transition (le tic moderne n°1).

## Exercice de la leçon

Trois morceaux du même sous-genre (BPM à ±2). Enchaîne-les avec des cohabitations d'au moins 32 temps, mains sur les EQ en continu, en te chronométrant : chaque morceau doit vivre au moins 3 minutes. Enregistre et écoute : peux-tu identifier À L'OREILLE le moment exact où chaque transition a commencé ? Si c'est difficile — bravo, c'est le but.`,
      quiz: [
        {
          question: "Quel est l'objectif d'un set house/techno réussi ?",
          options: [
            "Un flux continu où les débuts et fins de morceaux deviennent imperceptibles",
            "Mettre en valeur chaque cut",
            "Changer de morceau toutes les 90 secondes",
            "Jouer le plus fort possible",
          ],
          correctIndex: 0,
          explanation:
            "Le genre cultive l'hypnose : la transition invisible est l'idéal recherché.",
        },
        {
          question: "À quoi sert une boucle posée sur l'outro du morceau en cours ?",
          options: [
            "À allonger l'outro à volonté si le morceau suivant n'est pas prêt",
            "À créer un effet de scratch",
            "À monter le volume",
            "À rien en house",
          ],
          correctIndex: 0,
          explanation:
            "La boucle de secours est le filet du blend long : elle offre du temps sans casser le flux.",
        },
        {
          question: "Que font les mains d'un DJ house/techno pendant la cohabitation ?",
          options: [
            "Des micro-ajustements d'EQ en continu pour imbriquer les deux grooves",
            "Rien, le SYNC gère tout",
            "Elles scratchent",
            "Elles changent le master",
          ],
          correctIndex: 0,
          explanation:
            "Le tissage de deux morceaux sur 32 temps et plus se sculpte aux EQ en permanence.",
        },
      ],
    },
    // ============================================================ 3
    {
      title: "Hip-hop, trap, RnB : l'art du cut",
      duration: 16,
      content: `Changement complet de grammaire : ici, le morceau est ROI, la voix est sacrée, et la transition est un ÉVÉNEMENT. Bienvenue dans le mix urbain.

## Les fondamentaux du genre

- **Tempos** : boom-bap 85-95, trap moderne 130-150 (ressenti half-time à 65-75), RnB 60-100.
- **Structures** : intro courte (voire inexistante), couplets/refrains vocaux quasi continus.
- **La règle d'or : jamais deux voix en même temps.** Toute la technique du genre découle de cette contrainte.

## Les transitions du style

1. **Le cut sur le temps** : fader de B ouvert à l'avance, et bascule NETTE du crossfader pile sur un « 1 » (souvent à la fin d'une phrase vocale de A, ou après un mot fort). Sec, assumé, efficace.
2. **L'écho-out** : un écho (delay) sur le dernier mot/la dernière mesure de A, crossfader basculé pendant que l'écho « traîne » — B démarre pendant la queue d'écho. LA transition la plus utilisée du mix urbain : élégante et simple.
3. **Le spinback** : on « rembobine » violemment le morceau A (geste sur la jog en mode vinyle) et B démarre dans la foulée. Spectaculaire, à doser.
4. **Le blend instrumental** : repérer les 4-8 temps instrumentaux (intro, pont, outro) et y glisser un mini-blend classique. Demande une excellente connaissance des morceaux.
5. **Le drop sur acapella** (avancé) : laisser la voix de A finir SEULE (instru coupé aux EQ/filtre) et faire tomber l'instru de B dessous. Si les clés sont compatibles (cours Mix harmonique !), c'est un mini-mashup improvisé.

## Le rythme du set urbain

On joue souvent 60-90 secondes d'un titre (le refrain, le moment fort) et on passe au suivant : le public veut la DENSITÉ de ses morceaux préférés. D'où l'importance capitale des points cue posés sur les refrains de toute ta bibliothèque.

## Les « doubles » (teaser culture)

Jouer 2 fois de suite le même refrain culte (« wheel up » hérité du sound system) : tu coupes, tu relances au cue, la piste hurle. Marche UNIQUEMENT sur un titre que la piste adore — c'est un dialogue, pas un gimmick.

## Exercice de la leçon

Pose des cues « refrain » sur 20 titres urbains. Puis enchaîne 10 morceaux en 12 minutes maximum : cuts et échos-out uniquement, chaque transition sur une fin de phrase vocale. Enregistre. Critère : AUCUN chevauchement de voix, AUCUN trou de silence non voulu.`,
      quiz: [
        {
          question: "Quelle est la règle d'or du mix hip-hop ?",
          options: [
            "Jamais deux voix en même temps",
            "Toujours 64 temps de chevauchement",
            "Ne jamais utiliser le crossfader",
            "Mixer uniquement des instrumentaux",
          ],
          correctIndex: 0,
          explanation:
            "La voix est l'élément central du genre : toute superposition vocale est une cacophonie immédiate.",
        },
        {
          question: "Qu'est-ce que l'écho-out ?",
          options: [
            "Un écho sur la dernière mesure du morceau sortant, le suivant démarrant dans la queue d'écho",
            "Un doublement du volume",
            "Une boucle infinie",
            "Un effet réservé à la techno",
          ],
          correctIndex: 0,
          explanation:
            "L'écho « porte » la fin du morceau pendant que le suivant s'installe : la transition urbaine par excellence.",
        },
        {
          question: "Quand un « double » (rejouer le même refrain) fonctionne-t-il ?",
          options: [
            "Uniquement sur un titre que la piste adore — c'est un dialogue avec le public",
            "Sur n'importe quel morceau, systématiquement",
            "Seulement en warm-up",
            "Jamais, c'est interdit",
          ],
          correctIndex: 0,
          explanation:
            "Le wheel-up répond à une énergie réelle de la piste ; mécanique et sans lecture, il tombe à plat.",
        },
      ],
    },
    // ============================================================ 4
    {
      title: "Afro, dancehall, reggaeton, zouk : l'énergie et le groove",
      duration: 15,
      content: `Les musiques afro-caribéennes et latines dominent les pistes du monde entier — et singulièrement celles du Pacifique et des Caraïbes. Leur mix emprunte aux deux grammaires précédentes, avec des codes bien à elles.

## Les fondamentaux

- **Tempos** : zouk/kompa 85-105, dancehall 95-105, reggaeton ~90-100, afrobeats 100-115, amapiano 110-115, coupé-décalé 110-125.
- **Le groove avant tout** : ces styles vivent sur des patterns rythmiques signature (le dembow du reggaeton, le log drum de l'amapiano…). La transition doit respecter la CONTINUITÉ DU GROOVE : le public danse des pas précis — ne lui coupe pas les jambes.
- **Voix très présentes** → transitions courtes à moyennes (8-16 temps), rarement de très longs blends.

## Les techniques du style

1. **Le blend court sur percussions** : chevauchement de 8-16 temps sur sections percussives, bass swap rapide. Le pont idéal entre deux grooves cousins.
2. **Le cut à la voix** (hérité du hip-hop) : sur les fins de phrases chantées.
3. **Le rewind/pull-up** (culture sound system, dancehall) : le spinback du genre — à réserver aux titres que la piste réclame.
4. **L'acapella-pont** : une voix connue du style posée sur le groove suivant pendant 8 temps fait un pont somptueux entre deux morceaux (clés compatibles !).
5. **Les montées par paliers de tempo** : ces styles s'étagent naturellement (zouk 95 → dancehall 100 → afro 108 → coupé-décalé 118…) : une soirée peut MONTER en tempo par petits pas, sans jamais forcer. C'est l'art des soirées caribéennes réussies.

## La lecture de piste spécifique

Sur ces musiques, la piste danse EN COUPLE ou en pas codifiés bien plus qu'en house : observe les danseurs. S'ils sont « dedans » (couples formés, pas synchronisés), PROLONGE la zone de style — les ruptures de genre y sont plus coûteuses qu'ailleurs. Les enchaînements intra-style y sont rois.

## Exercice de la leçon

Construis trois « poches » de 4 morceaux (par exemple : zouk, afrobeats, dancehall), chacune ordonnée en tempo croissant. Mixe les 12 morceaux en montant progressivement du tempo le plus lent au plus rapide, avec des blends courts intra-poche et un pont net (cut, rewind ou acapella) entre les poches. C'est la colonne vertébrale d'une vraie soirée caribéenne/afro.`,
      quiz: [
        {
          question: "Pourquoi la continuité du groove est-elle critique dans ces styles ?",
          options: [
            "Le public danse des pas précis : casser le groove coupe les jambes des danseurs",
            "Parce que les morceaux n'ont pas de voix",
            "À cause du matériel utilisé",
            "Ce n'est pas plus critique qu'ailleurs",
          ],
          correctIndex: 0,
          explanation:
            "Dembow, log drum, kompa : les pas de danse suivent des patterns signature que la transition doit respecter.",
        },
        {
          question: "Comment une soirée afro-caribéenne monte-t-elle naturellement en énergie ?",
          options: [
            "Par paliers de tempo entre styles cousins (zouk → dancehall → afro → coupé-décalé)",
            "En doublant le BPM d'un coup",
            "En baissant le tempo toute la nuit",
            "En ne jouant qu'un seul style",
          ],
          correctIndex: 0,
          explanation:
            "L'étagement naturel des tempos de ces styles permet une montée douce et continue sur la soirée.",
        },
        {
          question: "Qu'est-ce qu'un « rewind/pull-up » ?",
          options: [
            "Rembobiner le morceau que la piste réclame pour le relancer — héritage sound system",
            "Une erreur de calage",
            "Un filtre passe-haut",
            "Le réglage du pitch",
          ],
          correctIndex: 0,
          explanation:
            "Le pull-up répond à l'enthousiasme de la piste sur UN titre : un dialogue, pas un automatisme.",
        },
      ],
    },
    // ============================================================ 5
    {
      title: "Changer de style et de tempo : les ponts de l'open format",
      duration: 18,
      content: `Le moment de vérité de tout DJ généraliste (bars, mariages, clubs généralistes) : passer de la pop au hip-hop, du hip-hop à la house, SANS vider la piste. Voici la boîte à ponts.

## Pont 1 : le moitié/double temps

Le plus élégant. Un morceau à 70 BPM (trap, RnB lent) partage sa grille avec un morceau à 140 (et 90 avec 180, 100 avec 200…) : les temps forts coïncident, seul le RESSENTI double ou se divise.

- Hip-hop 90 → house 120 ? Pas directement. Mais RnB 75 → house 150 ressenti ? Non plus. La vraie route : trap 140 (ressenti 70) → house 124 par palier (voir pont 3).
- Cas d'école : dancehall ~100 → drum'n'bass ~170 ne marche pas ; mais hip-hop 85-87 → DnB 170-174 = moitié/double PARFAIT. Les DJs UK en ont fait un classique.

## Pont 2 : le morceau-passerelle

Certains morceaux appartiennent à DEUX mondes : un remix house d'un titre rap, un titre afro aux accents EDM, une pop au groove dancehall… Le public suit le FAMILIER (la voix, le thème) pendant que le FOND change de style. Constitue une playlist « PONTS » dédiée — c'est l'outil le plus précieux de l'open format. 10 bons morceaux-passerelles couvrent 90 % des situations.

## Pont 3 : le palier de tempo

Pour aller de 100 à 126 BPM : ne tire pas un morceau de 26 BPM ! Route par paliers : 100 → un titre à 108 → un à 116 → arrivée à 124-126. Trois morceaux, dix minutes, et la piste n'a rien senti. (Le pitch peut aider : ±4 % par morceau = presque invisible avec keylock.)

## Pont 4 : la rupture assumée

Parfois le pont le plus court est l'événement : fin de morceau JOUÉE comme une fin (écho-out, ou même vraie fin de titre), micro-seconde de respiration, et BOUM — nouveau style, plein volume, sur un titre immanquable. Fonctionne si : (1) le titre d'arrivée est une valeur sûre absolue, (2) l'énergie de la salle est haute, (3) c'est RARE (1-2 fois par soirée).

## La carte mentale du set open format

Pense ta soirée en ZONES de style (30-45 min) reliées par des ponts préparés, plutôt qu'en zapping permanent : le zapping épuise, les zones installent des ambiances et les ponts deviennent des moments mémorables.

## Exercice de la leçon

Construis et enregistre LE parcours type : 4 zones (par ex. pop/RnB 95 → hip-hop/trap 140 ressenti 70 → afro/dancehall 105 → house 124), avec un pont DIFFÉRENT entre chaque zone (passerelle, moitié/double, paliers, rupture). C'est l'exercice de synthèse de tout le cours — et le format d'une vraie soirée généraliste.`,
      quiz: [
        {
          question: "Quel couple de tempos permet un pont moitié/double parfait ?",
          options: [
            "Hip-hop 85-87 BPM → drum'n'bass 170-174 BPM",
            "House 124 → techno 135",
            "Zouk 95 → house 126",
            "Pop 100 → trance 138",
          ],
          correctIndex: 0,
          explanation:
            "85-87 × 2 = 170-174 : les temps forts coïncident exactement, seul le ressenti double.",
        },
        {
          question: "Qu'est-ce qu'un morceau-passerelle ?",
          options: [
            "Un titre qui appartient à deux styles et porte le public du premier vers le second",
            "Le morceau le plus long du set",
            "Un morceau sans voix",
            "L'hymne du club",
          ],
          correctIndex: 0,
          explanation:
            "Remix house d'un rap, pop au groove dancehall… le familier (voix/thème) rassure pendant que le style change.",
        },
        {
          question: "Comment passer de 100 à 126 BPM sans choc ?",
          options: [
            "Par paliers : 2-3 morceaux intermédiaires (108, 116, puis 124-126)",
            "En tirant le pitch de +26 %",
            "En s'arrêtant 2 minutes",
            "C'est impossible",
          ],
          correctIndex: 0,
          explanation:
            "Trois morceaux, dix minutes : la montée par paliers est indétectable pour la piste.",
        },
      ],
    },
    // ============================================================ 6
    {
      title: "Ton profil de DJ polyvalent : synthèse et plan de travail",
      duration: 14,
      content: `Dernière ligne droite : transformer ces grammaires en compétence RÉELLE, et définir ton identité dans tout ça.

## La matrice de polyvalence

Évalue-toi honnêtement (1 à 5) sur chaque famille :

| Famille | Technique clé | Mon niveau |
|---|---|---|
| House/techno | Blend long, EQ continu, remplacement de drop | … |
| Hip-hop/RnB | Cut, écho-out, cues refrain, doubles | … |
| Afro/caribéen | Groove, paliers de tempo, rewind | … |
| Open format | Ponts, zones, morceaux-passerelles | … |

Ton profil n'a PAS besoin d'être uniforme : un spécialiste house avec de bonnes bases open format est plus employable qu'un « moyen partout ». Mais aucune case ne doit rester à 1 — le marché (bars, mariages, premières parties) récompense la polyvalence minimale.

## Le plan de travail par cycle de 6 semaines

- **Semaines 1-2** : ta famille la plus FAIBLE, 20 min/jour avec les exercices des leçons correspondantes.
- **Semaines 3-4** : les ponts (leçon 5) — un parcours 4 zones enregistré par semaine.
- **Semaines 5-6** : un set « conditions réelles » par semaine : 1 h, multi-styles, enregistré, analysé à froid (le lendemain).

Puis le cycle recommence avec la nouvelle famille la plus faible. En 6 mois, la matrice se remplit — mesurablement.

## Construire des bibliothèques par grammaire

La polyvalence est d'abord une affaire de PRÉPARATION :

- Des playlists par style ET par tempo (« afro 100-108 », « house 122-126 »…).
- La playlist « PONTS » (leçon 5), mise à jour en continu — ton bien le plus précieux.
- Des cues adaptés à chaque grammaire : intros/outros en house, REFRAINS en urbain.

*Les outils DeckLab s'alignent sur ce travail : Notations de clés et Roue Camelot pour les compatibilités, Générateur de playlists pour ordonner les poches, Tracklist horodatée pour documenter tes sets d'entraînement.*

## Le mot de la fin

Les styles sont des langues : plus tu en parles, plus tu peux voyager — et plus tu es demandé. Mais on ne devient pas interprète en un week-end : un cycle de 6 semaines à la fois.

## Exercice final

Remplis ta matrice de polyvalence aujourd'hui, date-la, et lance ton premier cycle de 6 semaines. Note dans ton agenda de la re-remplir à la fin du cycle. La différence entre les deux matrices sera ta meilleure source de motivation — et un excellent argument le jour où un établissement te demandera : « tu joues quoi ? ». Réponse : « ce qu'il faut, quand il faut. »`,
      quiz: [
        {
          question: "Quel profil de polyvalence vise-t-on ?",
          options: [
            "Une ou deux spécialités fortes, aucune famille en dessous du minimum",
            "Exactement le même niveau partout",
            "Une seule famille, les autres à zéro",
            "Aucun travail spécifique n'est utile",
          ],
          correctIndex: 0,
          explanation:
            "Spécialiste employable = excellence quelque part + bases solides partout : le marché récompense ce profil.",
        },
        {
          question: "Comment s'organise le cycle de progression de 6 semaines ?",
          options: [
            "Famille la plus faible → ponts → sets complets analysés, puis on recommence",
            "Six semaines sur la famille préférée",
            "Uniquement de la théorie",
            "Un style différent chaque jour",
          ],
          correctIndex: 0,
          explanation:
            "Cibler la faiblesse, travailler les liaisons, valider en conditions réelles : le cycle remplit la matrice méthodiquement.",
        },
        {
          question: "Quelle playlist est « le bien le plus précieux » du DJ open format ?",
          options: [
            "La playlist de morceaux-passerelles (PONTS), mise à jour en continu",
            "La playlist des titres les plus récents",
            "Une playlist de 10 000 morceaux non triés",
            "La playlist des morceaux sans voix",
          ],
          correctIndex: 0,
          explanation:
            "Dix bons ponts couvrent la majorité des changements de style : c'est l'outil de navigation de l'open format.",
        },
      ],
    },
  ],
};

export default courseData;
