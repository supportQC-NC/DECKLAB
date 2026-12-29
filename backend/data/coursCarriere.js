// backend/data/coursCarriere.js — cours « Vivre du DJing » : décrocher des
// dates, se professionnaliser, durer. Contenu original DeckLab (DEC-076).
// Les points juridiques/fiscaux sont donnés à titre informatif général.

const courseData = {
  title: "Vivre du DJing : décrocher des dates et durer",
  slug: "vivre-du-djing",
  description:
    "Mixer, c'est la moitié du métier. L'autre moitié : se faire connaître, décrocher des dates, fixer un cachet, être rebooké et construire une carrière qui dure. Le cours business que les DJs apprennent d'habitude à leurs dépens.",
  level: "beginner",
  language: "fr",
  status: "published",
  lessons: [
    // ============================================================ 1
    {
      title: "Le métier derrière la passion",
      duration: 11,
      content: `Il y a deux professions dans « DJ professionnel » : artiste ET micro-entreprise. Ce cours s'occupe de la seconde — celle qu'on n'apprend nulle part et qui décide pourtant de qui joue, où, et combien.

## La réalité du marché (sans filtre)

- Les établissements n'engagent pas « le meilleur DJ » : ils engagent le DJ qui **remplit leur salle, rassure, et simplifie leur soirée**. La fiabilité se vend mieux que la virtuosité.
- 80 % des dates viennent du réseau et de la réputation, pas des candidatures spontanées. Mais les 20 % restants font démarrer les carrières — d'où l'intérêt des plateformes comme le DJ Booking de DeckLab où les offres sont publiques.
- Le rebooking est le vrai KPI : une première date s'obtient, une résidence se MÉRITE — par le professionnalisme autant que par la musique.

## Les quatre piliers de ce cours

1. **L'identité** : un nom, une image, un positionnement qui se retient (leçon 2).
2. **La preuve** : démos, EPK, présence en ligne qui donnent confiance (leçons 3-4).
3. **La prospection** : décrocher des dates sans harceler personne (leçon 5).
4. **Le métier** : cachets, accords clairs, excellence en soirée, rebooking (leçons 6-8).

## L'état d'esprit : patron de TA petite entreprise

Personne ne viendra te chercher dans ta chambre. Réserve chaque semaine un créneau « business » (comme ton créneau de préparation musicale) : mettre à jour tes démos, répondre aux messages, relancer, candidater. Une heure par semaine, sans exception — c'est l'équivalent business du métronome.

## Exercice de la leçon

Écris en 3 phrases où tu veux être dans un an (type de lieux, fréquence de dates, rémunéré ou non). Ce document guide TOUTES les décisions des leçons suivantes — on ne prospecte pas pareil pour des mariages, des clubs techno ou des bars lounge.`,
      quiz: [
        {
          question: "Qu'est-ce qu'un établissement achète réellement en engageant un DJ ?",
          options: [
            "Une salle remplie, de la fiabilité et une soirée simplifiée",
            "Uniquement la virtuosité technique",
            "Le plus grand nombre de followers",
            "Le matériel du DJ",
          ],
          correctIndex: 0,
          explanation:
            "La fiabilité et l'effet sur la salle se vendent mieux que la technique pure.",
        },
        {
          question: "Quel est le vrai indicateur de réussite d'une date ?",
          options: [
            "Le rebooking — être réinvité",
            "Le nombre de stories postées",
            "La durée du set",
            "Le volume sonore atteint",
          ],
          correctIndex: 0,
          explanation:
            "Une première date s'obtient ; la résidence se mérite par le pro­fessionnalisme et l'effet sur la salle.",
        },
        {
          question: "Quelle habitude hebdomadaire construit la carrière ?",
          options: [
            "Un créneau « business » fixe : démos, réponses, relances, candidatures",
            "Poster trois fois par jour",
            "Attendre que le téléphone sonne",
            "Changer de nom d'artiste chaque mois",
          ],
          correctIndex: 0,
          explanation:
            "Une heure par semaine, sans exception : la régularité business vaut celle de l'entraînement.",
        },
      ],
    },
    // ============================================================ 2
    {
      title: "Nom, image, positionnement : ton identité d'artiste",
      duration: 13,
      content: `Avant de vendre quoi que ce soit, il faut savoir CE qu'on vend. Ton identité d'artiste est la réponse à une question simple : « pourquoi toi et pas un autre ? »

## Le nom d'artiste : les critères qui comptent

- **Prononçable et mémorisable** : si le patron du bar ne sait pas le répéter, il ne le recommandera pas.
- **Googlable** : cherche ton nom envisagé + « DJ » — si un DJ établi l'utilise déjà, change. Vérifie aussi la disponibilité sur les réseaux principaux.
- **Durable** : les noms « blagues » et les références datées vieillissent mal. Tu vas vivre avec 10 ans.

Une fois choisi : partout le MÊME, à l'identique (orthographe, casse). La cohérence construit la mémorisation.

## Le positionnement : choisis ton terrain

« Je mixe de tout pour tout le monde » = tu n'es la réponse évidente de personne. Les positionnements qui fonctionnent croisent un STYLE et un CONTEXTE :
- « House/disco élégante pour rooftops et cocktails »
- « Open format efficace pour mariages et événements d'entreprise »
- « Techno mélodique pour clubs et warehouses »

Tu pourras toujours accepter des dates hors cible — mais ta COMMUNICATION, elle, doit viser un terrain précis : c'est ce qui te rend recommandable (« pour ça, appelle untel »).

## L'image : cohérente avant d'être chère

Pas besoin d'un shooting à 1 000 € : il faut DES photos nettes de toi aux platines (en situation réelle, bien éclairées — demande à un ami lors de tes prochaines dates), une typo/couleur récurrente, et le même avatar partout. Sur DeckLab, soigne ton profil public : photo, accroche, styles, zone — c'est souvent LA première impression d'un établissement qui te découvre via une candidature.

## Exercice de la leçon

Formule ton positionnement en UNE phrase (style + contexte + ce qui te distingue), puis audite ton identité actuelle : même nom partout ? Photos en situation ? Profil DeckLab complet à 100 % (la jauge du profil te le dit) ? Corrige les trous cette semaine.`,
      quiz: [
        {
          question: "Pourquoi « je mixe de tout pour tout le monde » est-il un mauvais positionnement ?",
          options: [
            "On ne devient la réponse évidente de personne — donc personne ne vous recommande",
            "C'est techniquement impossible",
            "Les clubs l'interdisent",
            "Cela limite le nombre de followers",
          ],
          correctIndex: 0,
          explanation:
            "Un positionnement style + contexte rend recommandable : « pour ça, appelle untel ».",
        },
        {
          question: "Quel critère est indispensable pour un nom d'artiste ?",
          options: [
            "Prononçable, googlable et durable — identique partout",
            "Contenir le mot « DJ »",
            "Être le plus long possible",
            "Changer selon les styles joués",
          ],
          correctIndex: 0,
          explanation:
            "Un nom qu'on sait répéter, retrouver en ligne et assumer dans 10 ans — écrit pareil partout.",
        },
        {
          question: "Quel est le minimum viable pour l'image d'un DJ qui démarre ?",
          options: [
            "Des photos nettes en situation réelle + une identité visuelle cohérente partout",
            "Un logo animé en 3D",
            "Un shooting studio à 1 000 €",
            "Aucune image avant d'être connu",
          ],
          correctIndex: 0,
          explanation:
            "La cohérence (mêmes nom, avatar, couleurs) crédibilise plus que le budget.",
        },
      ],
    },
    // ============================================================ 3
    {
      title: "La démo qui décroche des dates",
      duration: 14,
      content: `Ta démo est ton CV sonore : c'est elle que le programmateur écoute (30 secondes, soyons réalistes) avant de décider si tu existes. Autant qu'elle soit pensée pour ça.

## La règle des 30 premières secondes

Les programmateurs écoutent le DÉBUT, puis sautent 2-3 fois au hasard. Conséquences directes :
- Ta démo démarre FORT : pas 3 minutes d'intro atmosphérique — ton meilleur enchaînement dans les 90 premières secondes.
- Chaque point de la démo doit être défendable : pas de passage faible « parce qu'il faut bien transiter ». 30 minutes excellentes battent 2 heures inégales.

## Une démo PAR cible

La démo unique envoyée partout est une erreur classique. Il te faut :
- **La démo club** (30-45 min) : ton style signature, mixage irréprochable, montée d'énergie construite.
- **La démo polyvalence** (20-30 min, si tu vises bars/événements) : plusieurs ambiances enchaînées avec goût — elle prouve l'adaptabilité.
- Un format court (10-15 min ou mini-vidéo) pour les réseaux et les premières approches.

## La qualité d'enregistrement : éliminatoire

Enregistre en direct de la table (sortie REC ou interface USB), JAMAIS au téléphone dans la pièce. Vérifie les niveaux (pas de saturation — le Mix Analyzer de DeckLab te donne un rapport objectif : BPM, saturation, niveaux). Une démo qui sature = direct à la corbeille, quel que soit le contenu.

## L'habillage qui fait pro

- Un titre clair : « [Ton Nom] — House/Disco Mix — Hiver 2027 » (pas « mix23_final_v2 »).
- Une tracklist horodatée en description (le générateur des DJ Tools fait ça en 2 minutes) : les programmateurs regardent la sélection autant qu'ils écoutent.
- Hébergée proprement (SoundCloud, Mixcloud, YouTube) ET liée sur ton profil DeckLab — tes mixes y sont joués en lecteur intégré, directement sur ta page.

## La fraîcheur

Une démo de plus d'un an te dessert : elle dit « inactif ». Rythme sain : une nouvelle démo par trimestre — ton créneau business hebdo en prépare une par rotation.

## Exercice de la leçon

Programme l'enregistrement de ta prochaine démo cible : la crate préparée (cours Préparation), le meilleur enchaînement placé dans les 90 premières secondes, enregistrement propre, analyse au Mix Analyzer, tracklist générée, mise en ligne titrée. Deadline : 2 semaines.`,
      quiz: [
        {
          question: "Comment un programmateur écoute-t-il une démo ?",
          options: [
            "Le début, puis 2-3 sauts au hasard — d'où l'importance des 90 premières secondes",
            "En entier, deux fois",
            "Uniquement la fin",
            "Il ne l'écoute jamais",
          ],
          correctIndex: 0,
          explanation:
            "La démo doit démarrer fort et être défendable à chaque point de saut.",
        },
        {
          question: "Pourquoi faut-il plusieurs démos ?",
          options: [
            "Chaque cible (club, bar/événement, réseaux) attend une preuve différente",
            "Pour occuper plus d'espace disque",
            "Les plateformes limitent la durée",
            "Une seule démo suffit toujours",
          ],
          correctIndex: 0,
          explanation:
            "Démo signature pour les clubs, démo polyvalence pour l'événementiel, format court pour l'approche.",
        },
        {
          question: "Qu'est-ce qui rend une démo immédiatement éliminatoire ?",
          options: [
            "La saturation et une mauvaise qualité d'enregistrement",
            "Une durée de 30 minutes",
            "L'absence de drops",
            "Un titre en français",
          ],
          correctIndex: 0,
          explanation:
            "Enregistrement direct de la table et niveaux vérifiés (Mix Analyzer) : non négociable.",
        },
      ],
    },
    // ============================================================ 4
    {
      title: "EPK et présence en ligne : inspirer confiance en 2 minutes",
      duration: 12,
      content: `L'EPK (Electronic Press Kit) est ton dossier de presse : tout ce qu'un programmateur doit savoir, au même endroit, en 2 minutes de lecture. C'est la différence entre « un gars qui mixe » et « un professionnel qu'on peut booker ».

## Le contenu d'un EPK efficace

1. **La bio courte** (80-120 mots) : qui tu es, ton style, tes faits d'armes VÉRIFIABLES. Pas de « passionné depuis toujours » — des faits : résidences, lieux joués, dates marquantes.
2. **2-3 photos HD** en situation.
3. **Les liens d'écoute** : tes 2 meilleures démos, pas dix.
4. **Les références** : lieux et événements où tu as joué (avec les fiches DeckLab co-signées en preuve — c'est exactement leur rôle).
5. **Les infos pratiques** : styles, formats de set (2 h, 4 h, all night), matériel maîtrisé, zone de déplacement, contact.

Ton profil DeckLab génère un EPK automatiquement depuis ces informations (bouton EPK du profil) : remplis le profil à fond, et le document existe.

## La bio : les 3 erreurs qui décrédibilisent

- Le roman de 800 mots (personne ne lit).
- Les superlatifs invérifiables (« le meilleur DJ de sa génération »).
- L'absence de FAITS : une bio sans un seul lieu ni une seule date nommable sonne creux. Même débutant, cite le concret : tes soirées étudiantes, ton bar régulier, ton classement au concours DeckLab.

## La présence en ligne : la cohérence avant le volume

Il vaut mieux UN réseau bien tenu (celui où est ta cible) + un profil DeckLab irréprochable que cinq comptes moribonds. Le réflexe du programmateur : il te cherche, il doit trouver en 30 secondes — qui tu es, comment tu sonnes, où tu as joué, comment te contacter. Teste toi-même ce parcours, chronomètre en main.

## Exercice de la leçon

Écris ta bio courte (80-120 mots, au moins 3 faits concrets). Complète ton profil DeckLab jusqu'à 100 % et ouvre ton EPK généré : enverrais-tu ce document à un club ce soir ? Corrige jusqu'à ce que la réponse soit oui.`,
      quiz: [
        {
          question: "Que contient une bio d'artiste crédible ?",
          options: [
            "80-120 mots avec des faits vérifiables (lieux, dates, résidences)",
            "800 mots de storytelling",
            "Des superlatifs sans preuves",
            "Uniquement la liste du matériel possédé",
          ],
          correctIndex: 0,
          explanation:
            "Les faits concrets, même modestes, crédibilisent plus que toutes les formules.",
        },
        {
          question: "Combien de démos lier dans un EPK ?",
          options: [
            "Les 2-3 meilleures seulement",
            "L'intégralité du catalogue",
            "Aucune, l'EPK est un document écrit",
            "Dix minimum",
          ],
          correctIndex: 0,
          explanation:
            "L'EPK sélectionne : deux preuves excellentes battent dix moyennes.",
        },
        {
          question: "Quel test valide ta présence en ligne ?",
          options: [
            "Un inconnu doit trouver en 30 secondes qui tu es, comment tu sonnes, où tu as joué et comment te contacter",
            "Avoir un compte sur chaque réseau existant",
            "Dépasser 1 000 abonnés",
            "Poster quotidiennement",
          ],
          correctIndex: 0,
          explanation:
            "Le parcours du programmateur pressé est le seul audit qui compte.",
        },
      ],
    },
    // ============================================================ 5
    {
      title: "Décrocher des dates : la prospection qui fonctionne",
      duration: 15,
      content: `Tu as l'identité, la démo, l'EPK. Maintenant : aller chercher les dates. Méthodiquement, sans spam, et par TOUS les canaux à la fois.

## Canal 1 : le terrain (le plus puissant)

Les dates se donnent entre gens qui se connaissent. Concrètement :
- **Sors là où tu veux jouer.** Deviens un visage familier du lieu AVANT de proposer quoi que ce soit. Un programmateur booke dix fois plus volontiers quelqu'un qu'il a déjà vu danser chez lui.
- **Soigne les autres DJs** : la majorité des premières dates viennent d'un DJ qui te recommande, te passe un warm-up, te cède une date qu'il ne peut pas faire. Les alertes SOS de DeckLab sont exactement ça — et la communauté aussi.
- **Les open decks** (annoncés sur DeckLab) : la voie d'entrée officielle. Un slot réussi + un merci au gérant + un suivi = souvent une vraie date.

## Canal 2 : les candidatures en ligne

Sur le DJ Booking DeckLab et ailleurs, une candidature qui sort du lot :
- Elle est PERSONNALISÉE : tu montres que tu connais le lieu (« j'étais à votre soirée X, le public réagissait bien à Y »).
- Elle répond au BESOIN de l'offre (style, format, niveau) au lieu de raconter ta vie.
- Elle est COURTE (5-8 lignes) avec UN lien d'écoute adapté à ce lieu — pas trois paragraphes et dix liens.
- Ton profil derrière est complet : le programmateur clique TOUJOURS.

## Canal 3 : l'approche directe

Pour les lieux sans offres publiées : un message court au bon interlocuteur (le programmateur, pas le compte Instagram général), au bon moment (en semaine, pas le samedi à 23 h), avec la bonne demande — pas « bookez-moi » mais « puis-je vous envoyer ma démo ? » ou mieux : « je serais ravi de faire un warm-up à l'occasion ». La petite porte ouvre le bâtiment.

## Le suivi : là où 90 % abandonnent

Sans réponse après 7-10 jours : UNE relance polie et brève. Puis on note, et on passe au suivant — on pourra retenter dans 3-6 mois avec du nouveau matériel (nouvelle démo, nouvelle référence). Tiens un tableau de prospection (lieu, contact, date, statut) : ta mémoire business. Jamais plus d'une relance : la frontière entre persévérance et harcèlement est la réputation de toute une carrière.

## Exercice de la leçon

Liste 10 lieux cibles ALIGNÉS avec ton positionnement (la carte DeckLab filtre par style et recrutement actif). Pour chacun : le canal d'approche choisi. Puis exécute : 3 candidatures personnalisées cette semaine, et un passage EN VRAI dans au moins un des lieux.`,
      quiz: [
        {
          question: "Quel est le canal le plus puissant pour décrocher des premières dates ?",
          options: [
            "Le terrain : fréquenter les lieux et soigner le réseau des autres DJs",
            "L'achat de publicités",
            "L'envoi massif du même message à 100 clubs",
            "Attendre d'être découvert",
          ],
          correctIndex: 0,
          explanation:
            "La majorité des premières dates viennent d'une recommandation ou d'un visage familier.",
        },
        {
          question: "Qu'est-ce qui distingue une bonne candidature en ligne ?",
          options: [
            "Personnalisée, courte, répondant au besoin de l'offre, avec UN lien adapté",
            "Trois paragraphes de biographie",
            "Dix liens vers toutes les démos",
            "Une demande de cachet en première ligne",
          ],
          correctIndex: 0,
          explanation:
            "5-8 lignes qui montrent que tu connais le lieu et réponds à SON besoin.",
        },
        {
          question: "Quelle est la règle du suivi de prospection ?",
          options: [
            "UNE relance polie après 7-10 jours, puis on passe au suivant (et on retente dans 3-6 mois)",
            "Relancer chaque jour jusqu'à réponse",
            "Ne jamais relancer",
            "Changer de nom et re-candidater",
          ],
          correctIndex: 0,
          explanation:
            "La persévérance s'arrête où le harcèlement commence — et la réputation circule vite.",
        },
      ],
    },
    // ============================================================ 6
    {
      title: "Cachets et accords clairs : parler argent sans trembler",
      duration: 14,
      content: `L'argent est le sujet le plus esquivé par les DJs débutants — et la première source de litiges. Parlons-en frontalement.

## Construire SON tarif (pas celui du voisin)

Un cachet se calcule, il ne se devine pas. Les composantes :
- **Le set lui-même** (durée × ton taux de base).
- **La préparation invisible** (digging, crate dédiée : des heures réelles).
- **Le transport, le matériel apporté, l'horaire** (après 2 h du matin, les férié, c'est majoré partout ailleurs — pourquoi pas pour toi ?).

Le calculateur de cachet des DJ Tools DeckLab structure exactement ce calcul. Compare aussi les tarifs indicatifs des DJs de ta ville sur l'annuaire : c'est TON marché réel, pas un barème théorique.

## Le « gratuit » : une décision stratégique, jamais une habitude

Jouer gratuitement se justifie dans trois cas : les open decks assumés, un événement caritatif choisi, une opportunité EXCEPTIONNELLE et vérifiable. Dans tous les autres cas, le gratuit dévalorise tout le monde — toi, et tous les DJs de ta ville. « C'est de la visibilité » : la visibilité ne paie ni le matériel ni les années d'entraînement. Un lieu qui encaisse des entrées et des bars peut payer son DJ.

## L'accord AVANT la date : la check-list écrite

Un échange écrit (la messagerie DeckLab laisse une trace propre) qui fixe :
1. Date, horaires de début ET de fin.
2. Le cachet et QUAND il est payé (à la soirée ? sous 30 jours ?).
3. Le matériel : qui fournit quoi (table, retour, micro ?).
4. Les à-côtés le cas échéant : transport, repas, hébergement.
5. Qui joue avant/après toi.

Cinq lignes suffisent. « On s'arrangera » n'est pas un accord — c'est un litige en préparation. Et après la soirée, la fiche co-signée DeckLab documente que la prestation a bien eu lieu.

## Le cadre légal : à régulariser selon TON pays

Jouer contre rémunération implique un statut (micro-entreprise, intermittence, dispositifs type GUSO pour les employeurs occasionnels en France, etc.) qui varie selon les pays et les situations. Ce cours ne remplace pas un conseil adapté : renseigne-toi auprès des organismes compétents de ton pays dès que les cachets deviennent réguliers. Jouer déclaré, c'est aussi pouvoir se défendre quand un cachet ne vient pas.

## Exercice de la leçon

Construis ta grille tarifaire avec le calculateur de cachet : tarif bar (2-3 h), tarif club (4 h), tarif événement privé. Puis rédige TON modèle d'accord en 5 points, prêt à copier-coller pour chaque future date.`,
      quiz: [
        {
          question: "Comment se construit un cachet de DJ ?",
          options: [
            "Set + préparation invisible + transport/matériel/horaires — un calcul, pas une devinette",
            "En divisant le prix d'entrée par deux",
            "En copiant le tarif d'un DJ célèbre",
            "Au feeling le soir même",
          ],
          correctIndex: 0,
          explanation:
            "Le calculateur de cachet structure ces composantes ; les tarifs locaux de l'annuaire donnent le marché réel.",
        },
        {
          question: "Dans quels cas jouer gratuitement se justifie-t-il ?",
          options: [
            "Open decks assumés, caritatif choisi, opportunité exceptionnelle vérifiable",
            "Chaque fois qu'on promet de la visibilité",
            "Pour tous les lieux qui le demandent",
            "Jamais, sous aucun prétexte",
          ],
          correctIndex: 0,
          explanation:
            "Hors ces trois cas, le gratuit dévalorise le DJ et tout le marché local.",
        },
        {
          question: "Que doit fixer l'accord écrit avant une date ?",
          options: [
            "Horaires, cachet et échéance de paiement, matériel, à-côtés, ordre de passage",
            "Uniquement le style musical",
            "Rien — la confiance suffit",
            "Le nombre de stories à poster",
          ],
          correctIndex: 0,
          explanation:
            "Cinq lignes écrites évitent 90 % des litiges — « on s'arrangera » n'est pas un accord.",
        },
      ],
    },
    // ============================================================ 7
    {
      title: "Le jour J : l'excellence professionnelle en soirée",
      duration: 13,
      content: `La musique fait la soirée ; le professionnalisme fait la CARRIÈRE. Voici le déroulé d'une date exécutée en pro, de la veille au lendemain.

## La veille

- Clés USB synchronisées et testées (cours Préparation, leçon 7). Sac complet : casque + secours, adaptateurs, multiprise courte, bouchons d'oreilles filtrés.
- Relis l'accord : horaires, contact sur place, matériel annoncé.
- Repère le lieu si tu ne le connais pas (trajet, parking, entrée artistes éventuelle).

## L'arrivée : 45-60 minutes avant

Arriver large n'est pas du zèle, c'est de l'assurance : le temps de saluer le gérant et l'équipe (le barman d'aujourd'hui est le gérant de demain), de brancher et TESTER (casque, les deux decks, le niveau master — discrètement, pendant que la salle est calme), et d'observer la piste du moment pour construire ton entrée en matière.

## Pendant le set : les règles d'or du lieu

- **Respecte le brief** : si le patron veut du lounge jusqu'à 23 h, c'est du lounge jusqu'à 23 h — même si TU t'ennuies. C'est SON établissement et SA clientèle.
- **Gère les demandes du public avec grâce** : un sourire, « je vois ce que je peux faire » — et le Live Requests de DeckLab peut canaliser ça proprement si le lieu s'y prête.
- **Les niveaux** : jouer trop fort est l'erreur de débutant par excellence. Le limiteur qui clignote et le personnel qui grimace sont tes signaux.
- **Zéro excès** : tu es au travail. L'open bar n'est pas un défi à relever.

## Le passage de relais

Avec le DJ suivant : propose un vrai enchaînement (son premier morceau calé sur ton dernier), présente l'état de la piste en deux phrases. Avec le précédent : ne casse pas son ambiance dans les 10 premières minutes — hérite, puis infléchis. Les DJs qui savent passer le relais sont ceux qu'on réinvite dans les line-ups.

## Le lendemain : le geste que personne ne fait

Un message bref au gérant : merci, un fait positif de la soirée, dispo pour la suite. Trente secondes qui te placent dans le 5 % des DJs qui le font. Puis : co-signe la fiche de soirée DeckLab (ton profil accumule les dates vérifiées) et note dans ton tableau ce qui a marché, ce qui a raté, et les morceaux qui ont fait réagir — ta mémoire de carrière.

## Exercice de la leçon

Rédige TA check-list personnelle « jour J » (veille / arrivée / set / relais / lendemain) adaptée à ton matériel et tes habitudes. Imprime-la ou mets-la dans ton téléphone : elle sort à chaque date, comme celle d'un pilote.`,
      quiz: [
        {
          question: "Pourquoi arriver 45-60 minutes avant son set ?",
          options: [
            "Saluer l'équipe, brancher et tester, observer la piste — l'assurance se prépare",
            "Pour boire des coups avec le public",
            "Pour jouer plus longtemps gratuitement",
            "Ce n'est pas nécessaire avec une clé USB",
          ],
          correctIndex: 0,
          explanation:
            "Le test discret du matériel et la lecture de la salle font les entrées en matière réussies.",
        },
        {
          question: "Que faire si le brief du patron ne correspond pas à tes envies musicales ?",
          options: [
            "Respecter le brief — c'est son établissement et sa clientèle",
            "Jouer ton style quand même",
            "Partir immédiatement",
            "Monter le volume jusqu'à ce qu'il cède",
          ],
          correctIndex: 0,
          explanation:
            "Le DJ pro sert la soirée du lieu ; la liberté artistique se gagne avec la confiance.",
        },
        {
          question: "Quel geste du lendemain distingue les DJs rebookés ?",
          options: [
            "Un message bref de remerciement au gérant + la fiche de soirée co-signée",
            "Publier la tracklist complète",
            "Demander immédiatement une augmentation",
            "Critiquer la sono sur les réseaux",
          ],
          correctIndex: 0,
          explanation:
            "Trente secondes de suivi placent dans le 5 % des DJs dont on se souvient positivement.",
        },
      ],
    },
    // ============================================================ 8
    {
      title: "Durer : résidences, réseau et hygiène de carrière",
      duration: 14,
      content: `Décrocher des dates est un sprint ; durer est un marathon. Dernière leçon : transformer les dates en carrière — et la carrière en vie tenable.

## La résidence : le Graal économique

Une résidence (date récurrente dans le même lieu) vaut dix one-shots : revenu prévisible, public qui se fidélise À TOI, terrain d'expérimentation. Comment elle s'obtient : par le rebooking répété (3-4 dates réussies au même endroit), puis une proposition structurée au gérant — « un rendez-vous mensuel, un nom de soirée, je m'occupe de l'identité et de la communication ». Tu ne vends plus un set : tu vends un ÉVÉNEMENT qui remplit sa salle un soir creux.

## Le réseau : jardinage, pas chasse

Le réseau se cultive quand on n'a besoin de rien : féliciter un DJ pour sa date, partager le travail d'un autre, répondre aux débutants qui te posent les questions que tu posais hier (la communauté DeckLab est faite pour ça), recommander un collègue pour une date qui ne te correspond pas. Chaque recommandation DONNÉE revient un jour — c'est la loi la plus fiable de ce métier.

## Mesurer ce qui compte

Une fois par trimestre, regarde tes chiffres de petite entreprise : nombre de dates, taux de rebooking, cachet moyen, et la répartition de tes sources de dates (terrain / plateformes / recommandations). Tu sauras OÙ investir ton heure business hebdomadaire. Ton DeckLab Wrapped annuel te fera la rétrospective — mais le trimestre est le bon rythme de pilotage.

## L'hygiène du marathon

- **Tes oreilles sont ton capital** : bouchons filtrés À CHAQUE date (les acouphènes sont irréversibles — tous les vétérans te le diront, souvent trop tard).
- **Le sommeil et les horaires décalés** : les nuits de week-end se paient ; organise les lendemains, surtout si tu as un emploi en parallèle.
- **La passion se protège** : garde des sessions de mix SANS enjeu (chez toi, pour le plaisir), des découvertes musicales hors prospection. Le jour où tu ne mixes plus que « pour le business », le public l'entend.

## Le mot de la fin

Relis ton objectif à un an (leçon 1). Tout ce cours tient en trois habitudes : une heure de business par semaine, l'excellence professionnelle à chaque date, et un réseau qu'on arrose. La technique t'ouvre la porte ; c'est la fiabilité qui te garde dans la pièce.

## Exercice final

Construis ton tableau de bord trimestriel (dates, rebooking, cachet moyen, sources) et remplis-le avec tes données actuelles — même si c'est « 2 dates, 0 rebooking, 0 € » : c'est ta ligne de départ. Rendez-vous dans trois mois pour mesurer le chemin. Bonne route. 🎧`,
      quiz: [
        {
          question: "Pourquoi une résidence vaut-elle dix one-shots ?",
          options: [
            "Revenu prévisible, public fidélisé au DJ, terrain d'expérimentation",
            "Elle paie toujours dix fois plus cher",
            "Elle dispense de préparation",
            "Elle garantit la célébrité",
          ],
          correctIndex: 0,
          explanation:
            "La récurrence transforme des dates en véritable assise économique et artistique.",
        },
        {
          question: "Comment se cultive un réseau professionnel durable ?",
          options: [
            "En donnant quand on n'a besoin de rien : recommandations, partages, entraide",
            "En ne contactant les gens que pour demander des dates",
            "En gardant toutes les opportunités pour soi",
            "En critiquant les autres DJs",
          ],
          correctIndex: 0,
          explanation:
            "Chaque recommandation donnée revient un jour — la loi la plus fiable du métier.",
        },
        {
          question: "Quel équipement protège le capital le plus précieux du DJ ?",
          options: [
            "Les bouchons d'oreilles filtrés, à chaque date",
            "Une housse de contrôleur",
            "Un deuxième casque",
            "Des gants de scratch",
          ],
          correctIndex: 0,
          explanation:
            "Les acouphènes sont irréversibles : les oreilles se protègent AVANT d'avoir mal.",
        },
      ],
    },
  ],
};

export default courseData;
