// backend/data/coursMixerEnSoiree.js — cours « Mixer en soirée » : warm-up,
// lecture du public, construction de l'énergie, gestion des imprévus et
// professionnalisme. Contenu original DeckLab (DEC-036).

const courseData = {
  title: "Mixer en soirée : lire le public et construire ta nuit",
  slug: "mixer-en-soiree-lire-le-public",
  description:
    "La technique ne fait pas la soirée : apprends le métier de la cabine — réussir un warm-up, lire une piste de danse en temps réel, construire l'énergie par vagues, tenir le peak time, gérer les demandes et les imprévus, et finir une nuit comme un professionnel.",
  level: "advanced",
  language: "fr",
  status: "published",
  lessons: [
    // ============================================================ 1
    {
      title: "Le warm-up : l'art le plus sous-estimé du DJing",
      duration: 15,
      content: `Le warm-up (l'ouverture de soirée) est le set le plus mal compris — et celui où se forgent les réputations auprès des programmateurs. Sa mission n'est PAS de faire danser : c'est de PRÉPARER la salle à danser.

## Ce que fait un bon warm-up

- **Installer une ambiance** : la musique donne envie de rester, de commander un verre, de parler un peu plus fort. Elle habille le lieu.
- **Monter TRÈS progressivement** : sur 1 à 2 heures, du fond sonore élégant vers des morceaux de plus en plus présents — sans jamais atteindre l'intensité du peak time. On vise 60-70 % de l'énergie maximale en fin de warm-up, pas plus.
- **Servir le DJ suivant** : lui laisser de la MARGE. Finir un warm-up sur les bombes de la nuit, c'est saboter la soirée (et griller sa réputation auprès des collègues : le milieu parle).

## Les codes concrets

- Tempo : commencer sous le tempo de croisière de la soirée (une soirée house à 124 s'ouvre volontiers à 115-120).
- Pas de hits massifs, pas de morceaux « mains en l'air » : des versions deep, des instrumentaux, des titres de qualité moins connus. Le warm-up est l'endroit où ta CULTURE musicale brille.
- Volume : nettement plus bas qu'en peak time — les gens doivent pouvoir discuter. C'est un réglage de respect (et souvent une consigne du lieu).

## Lire une salle qui ne danse pas (encore)

Sans piste remplie, les signaux sont ailleurs : des têtes qui hochent, des pieds qui battent au bar, des gens qui se rapprochent de la piste, les premières personnes qui se lancent. Chaque signal dit « la température monte ». Ton travail : la faire monter SANS précipiter.

## L'erreur fatale

Paniquer à 23 h parce que « personne ne danse » et sortir l'artillerie. À 23 h, personne ne DOIT danser : c'est le plan normal de la nuit. Le warm-up réussi se juge à minuit et demi — quand la piste explose sur les premières vraies bombes… que TU n'as pas jouées.

## Exercice de la leçon

Prépare une playlist de warm-up de 90 minutes pour TA soirée type (style que tu joues) : 60-70 % de l'énergie max, montée imperceptible, zéro hit sacrifié. Mixe-la en entier chez toi un soir, lumière tamisée, volume modéré — mets-toi dans les conditions. C'est un exercice d'HUMILITÉ : le plus dur est de se retenir.`,
      quiz: [
        {
          question: "Quelle est la mission du warm-up ?",
          options: [
            "Préparer la salle à danser — pas la faire danser",
            "Remplir la piste dès le premier morceau",
            "Jouer les plus gros hits en premier",
            "Tester le matériel",
          ],
          correctIndex: 0,
          explanation:
            "Le warm-up installe l'ambiance et monte la température progressivement, en laissant la marge pour la suite.",
        },
        {
          question: "Pourquoi ne jamais finir un warm-up sur les bombes de la nuit ?",
          options: [
            "Cela sabote la montée de la soirée et le set du DJ suivant",
            "Parce que les bombes sont trop longues",
            "Parce que le matériel chauffe",
            "Aucune raison, c'est conseillé",
          ],
          correctIndex: 0,
          explanation:
            "Les temps forts grillés en ouverture ne peuvent plus porter le peak time : la nuit plafonne trop tôt.",
        },
        {
          question: "Comment lit-on une salle qui ne danse pas encore ?",
          options: [
            "Têtes qui hochent, pieds qui battent, gens qui se rapprochent de la piste",
            "On ne peut rien lire sans danseurs",
            "Au nombre de verres vendus uniquement",
            "En demandant au micro qui veut danser",
          ],
          correctIndex: 0,
          explanation:
            "Avant la danse, le corps parle déjà : ces micro-signaux indiquent que la température monte.",
        },
      ],
    },
    // ============================================================ 2
    {
      title: "Lire la piste : les signaux et comment y répondre",
      duration: 17,
      content: `La compétence n°1 du DJ de soirée : transformer l'observation de la piste en décisions musicales, en continu, toute la nuit. Voici le tableau de bord.

## Les signaux positifs (continue dans cette direction)

- La piste se densifie ; des gens REJOIGNENT pendant un morceau.
- Les bras montent, des gens chantent les paroles.
- L'énergie des danseurs suit les breaks et drops (ils « jouent » avec le morceau).
- On vient te voir pour te dire « c'est quoi ce titre ?! » (le compliment suprême).

## Les signaux d'alerte (ajuste, sans paniquer)

- **Les sorties groupées** : 5-6 personnes quittent la piste sur le même morceau = message clair sur CE morceau ou cette direction.
- **La danse « polie »** : les gens bougent encore, mais sans intensité, les regards partent ailleurs, les téléphones sortent.
- **La piste « respire » trop** : elle se remplit et se vide à chaque changement de morceau = tes transitions cassent l'élan, ou ta direction zigzague.

## La boîte à réponses

1. **Un seul morceau faiblit** → transition anticipée (c'est pour ça qu'on prépare le suivant dès la première minute), sans drame : tout le monde joue parfois un morceau de trop.
2. **La direction faiblit** (2-3 morceaux mous d'affilée) → retour à la dernière « valeur sûre » : rejoue un territoire (style/époque) qui marchait il y a 20 minutes, PUIS tente une autre direction.
3. **La piste est acquise** → c'est le moment de PLACER tes découvertes et tes risques : une piste chaude pardonne (et adore) l'inattendu. La règle des pros : les paris se font sur une piste pleine, jamais pour remplir une piste vide.
4. **Trou d'air général** (ça arrive à tout le monde) → une valeur sûre générationnelle adaptée au lieu, pas la bombe ultime : on relance l'élan, on garde les sommets pour plus tard.

## Le rythme d'observation

Automatisme à installer : **chaque transition terminée = 10 secondes d'observation** (leçon déjà croisée dans les Bases — elle devient ici un réflexe vital). Scanne : densité, intensité, visages, bar vs piste. Décide. Retourne à la musique.

## Exercice de la leçon

À ta prochaine occasion d'observer une soirée (même sans mixer) : chronomètre 30 minutes et note chaque signal (positif/alerte) avec le morceau joué. Puis note ce que TU aurais fait. Cette gymnastique d'analyse — sans la pression de la cabine — est le meilleur simulateur de lecture de piste qui existe.`,
      quiz: [
        {
          question: "Que signalent des sorties groupées de la piste ?",
          options: [
            "Un message clair sur le morceau ou la direction en cours",
            "Que la soirée est finie",
            "Rien d'exploitable",
            "Que le volume est trop bas",
          ],
          correctIndex: 0,
          explanation:
            "Plusieurs départs simultanés sur un même titre sont la donnée la plus fiable de la piste : on ajuste la direction.",
        },
        {
          question: "Quand place-t-on ses découvertes et ses prises de risque ?",
          options: [
            "Sur une piste pleine et acquise — jamais pour remplir une piste vide",
            "En tout début de soirée",
            "Quand la piste se vide",
            "Jamais",
          ],
          correctIndex: 0,
          explanation:
            "Une piste chaude pardonne et adore l'inattendu ; une piste froide a besoin de valeurs sûres.",
        },
        {
          question: "Que fait-on après 2-3 morceaux mous d'affilée ?",
          options: [
            "Retour au dernier territoire qui fonctionnait, puis nouvelle direction",
            "On continue la même direction par principe",
            "On monte le volume",
            "On fait une pause micro",
          ],
          correctIndex: 0,
          explanation:
            "La « valeur sûre de rappel » restaure l'élan ; on explore à nouveau depuis une base solide.",
        },
      ],
    },
    // ============================================================ 3
    {
      title: "Construire l'énergie : la soirée en vagues",
      duration: 16,
      content: `Une soirée réussie n'est pas une montée en ligne droite : c'est une succession de VAGUES. Comprendre cette mécanique transforme ta façon de construire un set.

## Pourquoi des vagues ?

Physiologiquement, personne ne danse à intensité maximale pendant 3 heures. Une piste a besoin de cycles : montée → sommet → léger relâchement → remontée. Les relâchements ne sont pas des échecs : ce sont eux qui rendent les sommets possibles (exactement comme les breaks dans un morceau — la structure d'une soirée est fractale).

## L'anatomie d'une vague (20-40 minutes)

1. **L'installation** (2-3 morceaux) : un territoire musical s'installe, la piste s'y abonne.
2. **La montée** (2-3 morceaux) : intensité croissante dans ce territoire — tempos, énergie de production, notoriété des titres.
3. **Le sommet** (1-2 morceaux) : LE moment — un titre fort, un mashup (cours Mashup !), un classique au bon moment.
4. **Le relâchement contrôlé** (1-2 morceaux) : on redescend d'un cran — PAS un trou d'énergie : un morceau plus profond, un groove plus rond, une respiration. La piste souffle, boit, revient.

## Gérer la nuit entière

- **Chaque vague culmine un peu plus haut que la précédente** (jusqu'au peak time) : la soirée garde une direction ascendante globale.
- **Les munitions** : liste tes 10-15 « bombes » du soir AVANT la soirée, et répartis-les mentalement : 2-3 par vague maximum. (L'erreur de les griller d'un coup est déjà au programme du cours Bases — ici tu apprends à les ORCHESTRER.)
- **Le peak time** (le cœur de la nuit) : les vagues se resserrent, les sommets s'enchaînent plus vite, les relâchements raccourcissent. Mais même au peak : une micro-respiration toutes les 20 minutes garde la piste vivante.

## L'outil pratique : le plan par blocs

Ne planifie JAMAIS morceau par morceau (la piste décidera) : planifie par blocs de 30 minutes avec, pour chaque bloc : un territoire, une intention d'énergie (sur 10), et 2-3 options de sommet. Ce plan tient sur une note de téléphone — et il libère ta tête pour la lecture de piste.

## Exercice de la leçon

Rédige le plan par blocs d'une soirée de 4 heures (8 blocs) pour un contexte précis (bar, club, mariage — au choix) : territoire + énergie cible + options de sommet par bloc. Puis mixe les blocs 3-4-5 (le cœur) en conditions réelles chez toi, en respectant la mécanique de vagues. Enregistre et trace ta courbe d'énergie ressentie à la réécoute : vagues… ou ligne plate ?`,
      quiz: [
        {
          question: "Pourquoi une soirée se construit-elle en vagues ?",
          options: [
            "Personne ne danse à intensité maximale en continu : les relâchements rendent les sommets possibles",
            "Pour faire des pauses techniques",
            "Parce que les morceaux l'imposent",
            "C'est faux, il faut monter en ligne droite",
          ],
          correctIndex: 0,
          explanation:
            "Montée → sommet → respiration → remontée : le cycle physiologique de toute piste de danse.",
        },
        {
          question: "Qu'est-ce qu'un « relâchement contrôlé » ?",
          options: [
            "Redescendre d'un cran avec un morceau plus profond — pas un trou d'énergie",
            "Arrêter la musique 2 minutes",
            "Baisser le volume de moitié",
            "Jouer le morceau le plus dur de la nuit",
          ],
          correctIndex: 0,
          explanation:
            "La respiration garde la piste vivante : groove plus rond, intensité moindre, mais jamais de vide.",
        },
        {
          question: "Comment planifie-t-on une soirée de 4 heures ?",
          options: [
            "Par blocs de 30 minutes : territoire + énergie cible + options de sommet",
            "Morceau par morceau, dans l'ordre exact",
            "Aucune planification",
            "En copiant la tracklist d'un autre DJ",
          ],
          correctIndex: 0,
          explanation:
            "Le plan par blocs guide sans enfermer : la piste choisit les morceaux, le plan tient la direction.",
        },
      ],
    },
    // ============================================================ 4
    {
      title: "Les demandes du public : diplomatie de cabine",
      duration: 14,
      content: `« Tu peux mettre… ? » — la question qui rythme toutes les soirées généralistes. Les demandes sont à la fois une mine d'or d'informations et un champ de mines relationnel. Voici la diplomatie du métier.

## Changer de regard sur les demandes

Une demande est d'abord une DONNÉE : elle te dit ce qu'une partie du public attend. Trois demandes du même style en 20 minutes = une information de pilotage précieuse. Le DJ qui méprise les demandes se prive d'un capteur ; celui qui les suit toutes abandonne le pilotage. L'art est entre les deux.

## La grille de décision rapide

À chaque demande, trois questions silencieuses :

1. **Ça sert la piste ?** (pas seulement le demandeur et sa table)
2. **Ça rentre dans ma direction** actuelle ou prochaine ? (un titre dancehall pendant ma vague house : pas maintenant, peut-être dans 40 minutes)
3. **C'est jouable ici ?** (adapté au lieu, à la ligne musicale convenue avec le patron — cf. leçon 6)

Trois oui = joue-le (et observe : si ça marche, remercie le demandeur d'un signe — tu gagnes un allié pour la nuit).

## Les réponses qui préservent tout le monde

- **Le « oui différé »** (ton meilleur ami) : « Je te le place dès que ça colle, promis. » — et TIENS parole si c'est jouable. Les gens patientent volontiers quand ils se sentent entendus.
- **Le non d'orientation** : « Pas ce soir, la ligne de la soirée c'est [style] — mais regarde, je te mets [cousin jouable]. » Proposer une alternative transforme un refus en service.
- **Jamais** : le mépris, le débat technique, la leçon de goût. Dix secondes de sourire économisent dix minutes de tension.

## Les cas spéciaux

- **L'anniversaire/l'événement à la table** : prévenu à l'avance (par l'orga), c'est un MOMENT de la soirée — prépare-le. Imposé en direct, « oui différé » et tu le places à un relâchement contrôlé.
- **Le client insistant/alcoolisé** : reste cordial, bref, et si ça dérape, c'est le travail de la sécurité, pas le tien. Ne quitte pas tes platines pour un débat.
- **La demande du patron** : voir leçon 6 — c'est une autre catégorie (contractuelle !).

## Exercice de la leçon

Prépare tes phrases : écris TA version du « oui différé » et du « non d'orientation », naturelles dans ta bouche. Puis liste les 10 demandes les plus probables de ton contexte (mariage ? bar ? club ?) et décide à froid : jouable / différable / hors ligne + alternative. En soirée, tu ne réfléchiras plus : tu appliqueras.`,
      quiz: [
        {
          question: "Qu'est-ce qu'une demande du public, fondamentalement ?",
          options: [
            "Une donnée sur les attentes d'une partie du public — un capteur à exploiter",
            "Une agression à repousser",
            "Un ordre à exécuter",
            "Du bruit sans valeur",
          ],
          correctIndex: 0,
          explanation:
            "Plusieurs demandes convergentes sont une information de pilotage ; les suivre toutes ou les mépriser toutes sont deux erreurs symétriques.",
        },
        {
          question: "Qu'est-ce que le « oui différé » ?",
          options: [
            "« Je te le place dès que ça colle » — et on tient parole si c'est jouable",
            "Dire oui sans jamais jouer le titre",
            "Refuser poliment",
            "Jouer le titre immédiatement",
          ],
          correctIndex: 0,
          explanation:
            "Le demandeur se sent entendu, le DJ garde le contrôle du timing : la réponse gagnant-gagnant du métier.",
        },
        {
          question: "Face à un client insistant et alcoolisé, que fait le DJ ?",
          options: [
            "Cordial et bref ; si ça dérape, c'est le rôle de la sécurité",
            "Il quitte les platines pour s'expliquer",
            "Il coupe la musique",
            "Il cède à toutes les demandes",
          ],
          correctIndex: 0,
          explanation:
            "Le DJ reste à son poste et à sa mission ; la gestion des débordements appartient à l'équipe du lieu.",
        },
      ],
    },
    // ============================================================ 5
    {
      title: "Les imprévus techniques : rester pro quand tout lâche",
      duration: 15,
      content: `Coupure de son, logiciel qui plante, fichier corrompu, micro qui s'invite… En soirée, la question n'est pas SI un pépin arrivera, mais QUAND. Le professionnalisme, c'est la préparation.

## La prévention (90 % du travail)

- **La clé USB de secours** : tes playlists essentielles sur une clé formatée pour les lecteurs du lieu (et une DEUXIÈME clé dans la poche). Même à l'ère du streaming : le fichier local est roi en soirée.
- **Le kit de survie** : casque de secours (ou écouteurs), câbles RCA/jack de rechange, adaptateurs, multiprise, lampe. Un petit sac dédié, toujours prêt.
- **L'arrivée en avance** : 45-60 minutes avant. Tester TOUTE la chaîne : decks, table, sorties, micro, niveaux — AVANT l'arrivée du public. Les pannes découvertes à 22 h se règlent ; à minuit, elles se subissent.
- **Connaître l'installation** : où est l'ampli ? le disjoncteur ? qui a les clés du local technique ? Deux questions à l'arrivée qui sauvent des soirées.

## Pendant la panne : le protocole

1. **Pas de panique VISIBLE** : le public lit ton visage. Un DJ calme = un incident ; un DJ paniqué = une catastrophe.
2. **Diagnostique la chaîne** (cours Bases, leçon 2 — elle sert ici !) : le son sort-il du deck ? de la table ? de l'ampli ? Remonte maillon par maillon.
3. **La musique d'abord** : si UN deck fonctionne encore, joue dessus (même en boucle) pendant que tu répares. Si plus rien : téléphone + câble mini-jack sur la table (le hack de survie universel) le temps de redémarrer.
4. **Le redémarrage assumé** : un logiciel gelé se redémarre FRANCHEMENT (pas 5 minutes d'espoir). 60 secondes de silence assumées avec un sourire et un mot au micro valent mieux que 10 minutes d'agonie sonore.

## Les scénarios à répéter chez soi

Comme un pilote : simule ! (1) Ton logiciel plante en plein mix — chronomètre ta reprise. (2) Ton laptop meurt — bascule sur la clé USB. (3) Le fichier du morceau suivant est corrompu — enchaîne sur autre chose en 10 secondes. Trois simulations par mois et plus rien ne t'effraie.

## Exercice de la leçon

Constitue PHYSIQUEMENT ton kit de survie cette semaine (liste ci-dessus) et prépare ta clé USB de secours : 3 playlists (chill/médium/fort) de 20 titres chacune, testée sur un autre matériel que le tien. Puis exécute la simulation n°1 (plantage en plein mix) et note ton temps de reprise. Tu recommenceras le mois prochain : ce chrono-là aussi doit progresser.`,
      quiz: [
        {
          question: "Quel est le réflexe n°1 pendant une panne ?",
          options: [
            "Rester calme en apparence et diagnostiquer la chaîne maillon par maillon",
            "Annoncer la panique au micro",
            "Quitter la cabine pour chercher de l'aide",
            "Tout débrancher d'un coup",
          ],
          correctIndex: 0,
          explanation:
            "Le public lit le DJ : un incident géré calmement reste un détail ; la méthode de diagnostic remonte la chaîne du son.",
        },
        {
          question: "Que contient la préparation anti-panne minimale ?",
          options: [
            "Clé USB de secours testée, kit câbles/casque, arrivée en avance pour tout tester",
            "Un deuxième jeu de platines complet",
            "Rien, les pannes sont imprévisibles",
            "Le numéro d'un autre DJ",
          ],
          correctIndex: 0,
          explanation:
            "Prévention = 90 % du professionnalisme : secours, kit, test complet avant l'arrivée du public.",
        },
        {
          question: "Le logiciel gèle en plein set : que fait le pro ?",
          options: [
            "Il redémarre franchement, quitte à assumer une minute de silence avec un mot au public",
            "Il attend en espérant que ça revienne",
            "Il secoue l'ordinateur",
            "Il rentre chez lui",
          ],
          correctIndex: 0,
          explanation:
            "Une coupure franche et assumée vaut mieux qu'une agonie sonore : on répare, on relance, on repart.",
        },
      ],
    },
    // ============================================================ 6
    {
      title: "Avant, pendant, après : le professionnalisme complet",
      duration: 16,
      content: `Dernière leçon : tout ce qui entoure la musique — et qui fait qu'on te RAPPELLE. Car la vérité du métier : on rappelle rarement le DJ « techniquement parfait », on rappelle TOUJOURS le DJ fiable qui a fait danser.

## Avant la soirée : le brief

Les questions à poser à l'organisateur/au patron AVANT (idéalement par écrit) :

- **La ligne musicale** : styles souhaités, interdits éventuels, moments spéciaux (anniversaire, ouverture, animations) ?
- **Les horaires exacts** : début, fin, pauses éventuelles. (Le minuteur de set DeckLab prendra le relais en cabine.)
- **Le matériel sur place** : marques/modèles, table, sono, micro — pour préparer ta clé au bon format et ton adaptation.
- **Les conditions** : cachet, acompte éventuel, repas/boissons, parking/accès matériel. Un échange écrit, même simple, protège tout le monde (le calculateur de cachet DeckLab aide à chiffrer ; les retours d'expérience de la DJ Map t'informent sur les lieux).

## Pendant : les règles d'or non musicales

- **Ponctualité absolue** : en avance, TOUJOURS (cf. leçon 5).
- **Sobriété de travail** : tu es en service. Un verre offert se gère ; la cabine n'est pas le bar.
- **Respect du lieu et de l'équipe** : serveurs, sécurité, techniciens — ce sont tes collègues du soir, et les premiers prescripteurs de ton nom auprès du patron.
- **Les horaires se respectent À LA MINUTE** : finir à l'heure convenue (ni avant… ni après si le lieu doit fermer — les amendes de nuisance existent, et c'est le patron qui les paie).

## Après : la boucle de progression

1. **Le lendemain, à froid** : 15 minutes de débrief personnel. Trois réussites, trois axes de travail, les morceaux révélations et les plantades — dans un carnet (ou une note : la constance compte plus que l'outil).
2. **L'enregistrement** : si tu as pu enregistrer ton set, réécoute en diagonale avec ta liste de fautes de son (cours Mixer propre). Publie les meilleurs extraits sur ton profil DJ DeckLab : c'est ta vitrine pour les établissements.
3. **Le message post-soirée** : un mot bref à l'organisateur (« merci, super soirée, dispo pour la prochaine ») + le règlement convenu. La fiabilité administrative fait les clients récurrents.
4. **Les retours d'expérience** : documente tes prestations (dates, lieux, conditions réelles) — sur DeckLab, tes avis factuels sur les établissements aident toute la communauté, et ton historique bâtit ta crédibilité.

## Le mot de la fin du cours

La technique t'a amené en cabine ; la lecture de piste et le professionnalisme t'y maintiendront. Les plus belles carrières de DJ sont faites de 1 000 soirées réussies bien plus que d'un coup d'éclat.

## Exercice final

Rédige tes trois documents de pro réutilisables : (1) ta liste de questions de brief, (2) ta checklist matériel + arrivée, (3) ton modèle de débrief post-soirée. Range-les où tu les retrouveras avant CHAQUE date. Puis applique le cycle complet (brief → soirée → débrief) à ta prochaine prestation, même amicale. Bienvenue chez les professionnels.`,
      quiz: [
        {
          question: "Que couvre le brief avant une soirée ?",
          options: [
            "Ligne musicale, horaires, matériel sur place et conditions — idéalement par écrit",
            "Uniquement le montant du cachet",
            "Rien, on improvise sur place",
            "La playlist exacte morceau par morceau",
          ],
          correctIndex: 0,
          explanation:
            "Un échange écrit simple cadre la prestation et protège les deux parties — la base du professionnalisme.",
        },
        {
          question: "Pourquoi respecter l'horaire de fin à la minute ?",
          options: [
            "Obligations du lieu (fermeture, nuisances) : dépasser peut coûter cher au patron",
            "Pour partir plus vite",
            "C'est sans importance",
            "Pour jouer moins de morceaux",
          ],
          correctIndex: 0,
          explanation:
            "Les contraintes réglementaires des lieux sont réelles : la fiabilité horaire fait partie de la prestation.",
        },
        {
          question: "Que contient le débrief du lendemain ?",
          options: [
            "Trois réussites, trois axes de travail, les révélations et les plantades — à froid",
            "Uniquement les compliments reçus",
            "La suppression de l'enregistrement",
            "Rien, on passe à la suite",
          ],
          correctIndex: 0,
          explanation:
            "La boucle soirée → analyse → ajustement est le moteur de progression du DJ de métier.",
        },
      ],
    },
  ],
};

export default courseData;
