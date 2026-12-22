// backend/data/coursDdjGrv6.js — cours débutant « Prendre en main la
// DDJ-GRV6 » : chaque zone du contrôleur expliquée pas à pas, en s'appuyant
// sur le schéma pédagogique numéroté /uploads/academy/ddj-grv6-schema.svg.
// Les numéros (1) à (18) renvoient aux pastilles du schéma.

const SCHEMA = "![Schéma pédagogique numéroté de la DDJ-GRV6](/uploads/academy/ddj-grv6-schema.svg)";

const courseData = {
  title: "Prendre en main la DDJ-GRV6 : chaque bouton expliqué aux débutants",
  slug: "prise-en-main-ddj-grv6",
  description:
    "Le guide du débutant sur le contrôleur AlphaTheta DDJ-GRV6 : un schéma numéroté et des chapitres progressifs pour comprendre chaque bouton, potard et fader — navigation, transport, jog wheels, tempo, table de mixage, pads, boucles, effets et Groove Circuit — jusqu'à votre première session complète.",
  level: "beginner",
  language: "fr",
  coverImage: "/uploads/academy/ddj-grv6-schema.svg",
  status: "published",
  lessons: [
    // ============================================================ 1
    {
      title: "Vue d'ensemble : les 5 grandes zones du contrôleur",
      duration: 15,
      content: `Bienvenue ! Avant d'appuyer sur quoi que ce soit, apprenons à LIRE le contrôleur. Posé devant vous, il se découpe en zones que l'on retrouve sur presque tous les contrôleurs DJ — une fois ces zones comprises, vous saurez vous repérer sur n'importe quel matériel.

${SCHEMA}

*Gardez ce schéma sous les yeux pendant tout le cours : chaque chapitre renvoie à ses numéros. Les deux decks sont symétriques — ce qui est expliqué à gauche vaut à droite.*

## Les 5 zones

1. **Les decks (gauche et droite)** : chacun pilote un morceau. On y trouve la jog wheel (2), les boutons de transport Play/Cue (3-4), le fader de tempo (10), les pads (7) et la section de boucles (9).
2. **La table de mixage (au centre)** : c'est elle qui décide de **ce que le public entend**. Gain (11), égaliseur (12), filtre CFX (13), faders de voie (14) et crossfader (15).
3. **La navigation (1)** : l'encodeur rotatif et les boutons LOAD, pour parcourir votre bibliothèque et charger un morceau sur un deck.
4. **Les effets** : Beat FX (17) côté logiciel, et la section **Groove Circuit (18)** — la signature de la GRV6, on lui consacre un chapitre entier.
5. **La pré-écoute casque (16)** : écouter le prochain morceau dans le casque SANS que le public l'entende. C'est l'outil n°1 du DJ.

## Le trajet du son (à mémoriser)

Morceau chargé sur le deck → réglé par le **TRIM** (11) → sculpté par l'**EQ** (12) → dosé par le **fader de voie** (14) → réparti par le **crossfader** (15) → sortie vers les enceintes. Si vous n'entendez rien, remontez cette chaîne maillon par maillon : c'est la méthode de diagnostic universelle.

## Branchements (dans l'ordre)

1. Branchez le contrôleur à l'ordinateur en USB.
2. Branchez les enceintes sur la sortie MASTER (à l'arrière), volume à zéro.
3. Branchez votre casque sur la prise casque (en façade).
4. Lancez votre logiciel (la GRV6 fonctionne avec rekordbox et Serato DJ Pro).
5. Montez le volume des enceintes en DERNIER, progressivement.

*Pour les détails de câblage propres à votre installation, le manuel officiel AlphaTheta reste la référence.*

## Exercice de la leçon

Sans musique : montrez du doigt sur VOTRE contrôleur (ou sur le schéma) les 18 éléments numérotés, dans l'ordre, en disant leur rôle à voix haute. Recommencez jusqu'à ne plus hésiter.`,
      quiz: [
        {
          question: "Quelle zone décide de ce que le public entend ?",
          options: [
            "La table de mixage centrale",
            "La jog wheel",
            "La section de navigation",
            "Les pads de performance",
          ],
          correctIndex: 0,
          explanation:
            "Les decks pilotent les morceaux, mais c'est la table de mixage (gain, EQ, faders, crossfader) qui dose ce qui sort vers le public.",
        },
        {
          question: "Dans le trajet du son, quel réglage vient en premier ?",
          options: ["Le TRIM (gain d'entrée)", "Le crossfader", "Le fader de voie", "L'égaliseur"],
          correctIndex: 0,
          explanation:
            "TRIM → EQ → fader de voie → crossfader : le gain d'entrée se règle toujours en premier.",
        },
        {
          question: "Dans quel ordre branche-t-on le matériel ?",
          options: [
            "USB, enceintes volume à zéro, casque, logiciel, puis volume en dernier",
            "Volume à fond d'abord pour tester",
            "Le casque suffit, pas besoin d'enceintes",
            "Le logiciel avant de brancher l'USB, obligatoirement",
          ],
          correctIndex: 0,
          explanation:
            "On monte toujours le volume des enceintes en dernier, progressivement — vos oreilles et vos enceintes vous remercieront.",
        },
      ],
    },
    // ============================================================ 2
    {
      title: "Naviguer et charger un morceau (1) : encodeur et LOAD",
      duration: 10,
      content: `Premier geste de toute session : trouver un morceau et l'envoyer sur un deck. Tout se passe dans la zone de navigation (1), en haut au centre.

## L'encodeur rotatif (BROWSE)

C'est la molette crantée au centre haut du mixer :

- **Tournez** : la sélection monte et descend dans la liste de morceaux du logiciel.
- **Appuyez** : vous entrez dans le dossier/la playlist sélectionnée (et, selon le logiciel, un nouvel appui revient en arrière ou développe la vue).
- Combiné à **SHIFT** (6), l'encodeur accélère le défilement ou replie l'arborescence selon le logiciel.

## Les boutons LOAD

De part et d'autre de l'encodeur : **LOAD 1** envoie le morceau sélectionné sur le deck de gauche, **LOAD 2** sur le deck de droite. Règle de sécurité absolue : **ne chargez JAMAIS sur un deck qui joue face au public** — vérifiez toujours quel deck est « en l'air » avant d'appuyer.

## Préparer sa bibliothèque AVANT de jouer

La navigation n'est agréable que si la bibliothèque est rangée :

- analysez vos morceaux dans le logiciel (BPM et tonalité calculés à l'avance) ;
- créez des playlists courtes par ambiance ou par moment de soirée (20-40 titres) ;
- utilisez le tri par BPM pour trouver rapidement un morceau compatible avec celui qui joue.

## Exercice de la leçon

Logiciel ouvert : chargez 10 morceaux différents en alternant deck 1 et deck 2, uniquement avec l'encodeur et les boutons LOAD, sans toucher la souris. Objectif : moins de 10 secondes par chargement.`,
      quiz: [
        {
          question: "À quoi sert un APPUI sur l'encodeur de navigation ?",
          options: [
            "À entrer dans le dossier ou la playlist sélectionnée",
            "À lancer la lecture du morceau",
            "À couper le son du deck",
            "À activer le mode scratch",
          ],
          correctIndex: 0,
          explanation:
            "Tourner = parcourir, appuyer = ouvrir. La lecture, elle, se lance avec PLAY sur le deck.",
        },
        {
          question: "Quelle est la règle de sécurité avec les boutons LOAD ?",
          options: [
            "Ne jamais charger sur un deck qui joue face au public",
            "Toujours charger les deux decks en même temps",
            "Charger uniquement avec la souris",
            "Appuyer deux fois pour confirmer",
          ],
          correctIndex: 0,
          explanation:
            "Charger un morceau sur le deck en cours de lecture coupe brutalement la musique : vérifiez toujours le deck visé.",
        },
        {
          question: "Pourquoi analyser ses morceaux dans le logiciel avant de jouer ?",
          options: [
            "Pour que BPM et tonalité soient déjà calculés au moment de mixer",
            "Pour augmenter le volume maximum",
            "C'est obligatoire pour que le son sorte",
            "Pour supprimer les doublons automatiquement",
          ],
          correctIndex: 0,
          explanation:
            "L'analyse prépare BPM, grille de temps et tonalité — indispensables pour le SYNC, les boucles et le mix harmonique.",
        },
      ],
    },
    // ============================================================ 3
    {
      title: "Le transport : PLAY (3), CUE (4), SYNC (5) et SHIFT (6)",
      duration: 15,
      content: `Quatre boutons, et déjà 80 % de votre pilotage. Ils se trouvent en bas de chaque deck.

## PLAY/PAUSE (3) — le grand bouton du bas

Lance et met en pause la lecture du deck. Simple… mais le réflexe pro consiste à TOUJOURS lancer la lecture **sur un temps fort** (le « 1 » d'une phrase — voir notre cours « Enchaînements & phrasé musical »).

## CUE (4) — le bouton le plus mal compris des débutants

Le CUE principal mémorise un **point de départ** :

- **À l'arrêt** : appuyer sur CUE pose le point cue à l'endroit où vous êtes.
- **En lecture** : appuyer sur CUE **arrête le morceau et revient** au point cue.
- **Maintenir CUE enfoncé** : le morceau joue tant que le bouton est maintenu, puis revient au point au relâchement — parfait pour pré-écouter un départ.

Prenez l'habitude de poser votre point cue sur le premier temps fort de l'intro : votre morceau est alors « armé », prêt à partir au bon moment.

## BEAT SYNC (5) — l'aide au calage

SYNC aligne automatiquement le tempo (et selon le logiciel, la phase des temps) de votre deck sur l'autre deck. Deux conseils de formateur :

- servez-vous-en au début pour vous CONCENTRER sur l'EQ, le volume et le phrasé — c'est déjà beaucoup ;
- apprenez quand même le calage manuel à l'oreille (chapitre Tempo) : le jour où la grille de temps du logiciel est fausse, seul votre calage manuel vous sauvera.

## SHIFT (6) — la deuxième couche

SHIFT ne fait rien tout seul : maintenu, il donne une **seconde fonction** à presque tous les boutons (inscrite en petit sur le matériel). Exemples courants : SHIFT + PLAY ou SHIFT + CUE pour des comportements alternatifs de lecture/retour, SHIFT + pad pour supprimer un hot cue, SHIFT + SYNC pour désactiver des aides. Réflexe à prendre : quand vous découvrez un bouton, testez aussi ce qu'il fait avec SHIFT.

## Exercice de la leçon

Sur un morceau : posez le point cue sur le premier temps fort. Maintenez CUE pour pré-écouter le départ, relâchez, puis lancez proprement avec PLAY pile sur le « 1 ». Répétez 10 fois jusqu'à ce que le départ soit net à chaque fois.`,
      quiz: [
        {
          question: "Que se passe-t-il quand on MAINTIENT le bouton CUE enfoncé ?",
          options: [
            "Le morceau joue tant que le bouton est maintenu, puis revient au point cue",
            "Le morceau est supprimé du deck",
            "Le tempo est doublé",
            "Le crossfader se centre automatiquement",
          ],
          correctIndex: 0,
          explanation:
            "C'est la pré-écoute de départ : idéal pour vérifier son point cue avant de lancer pour de vrai.",
        },
        {
          question: "Que fait BEAT SYNC ?",
          options: [
            "Il aligne le tempo du deck sur celui de l'autre deck",
            "Il synchronise les lumières de la salle",
            "Il remplace l'égaliseur",
            "Il charge automatiquement le morceau suivant",
          ],
          correctIndex: 0,
          explanation:
            "SYNC cale le tempo (et selon le logiciel la phase) sur l'autre deck — une aide, pas un substitut au calage à l'oreille.",
        },
        {
          question: "À quoi sert le bouton SHIFT ?",
          options: [
            "Maintenu, il donne une seconde fonction aux autres boutons",
            "Il monte le volume général",
            "Il éteint le contrôleur",
            "Il inverse les deux decks",
          ],
          correctIndex: 0,
          explanation:
            "SHIFT est une « deuxième couche » : les fonctions alternatives sont souvent sérigraphiées en petit sur le matériel.",
        },
      ],
    },
    // ============================================================ 4
    {
      title: "La jog wheel (2) : pitch bend, scratch et repérage",
      duration: 15,
      content: `La grande roue de chaque deck intimide — elle est en réalité très logique : **le dessus et la tranche ne font pas la même chose**.

## Les deux surfaces

- **Le dessus (plat, tactile)** : comme poser la main sur un vinyle — en mode VINYL, toucher le dessus **stoppe la lecture** et permet de scratcher ou de se déplacer précisément dans le morceau.
- **La tranche (le bord cranté)** : ne stoppe PAS la lecture. La faire tourner **accélère ou freine légèrement** le morceau en cours : c'est le **pitch bend**, l'outil du recalage fin.

## Le pitch bend : votre geste de survie

Pendant un mix, si les deux morceaux se décalent légèrement (« ça galope »), un petit coup de tranche remet le temps fort en place :

- le morceau entrant est **en retard** → poussez la tranche vers l'avant (accélère brièvement) ;
- il est **en avance** → freinez la tranche vers l'arrière.

Des touches COURTES et douces : on corrige par petites impulsions, jamais en forçant.

## À l'arrêt : le repérage précis

Deck en pause, faire tourner la jog déplace la tête de lecture cran par cran : parfait pour poser un point cue PILE sur le premier coup de kick. Zoomez sur la waveform du logiciel pour viser juste.

## Le scratch (aperçu)

En mode VINYL, main sur le dessus : tirer/pousser le morceau en rythme pendant que l'autre main gère le crossfader. C'est une discipline à part entière — retenez pour l'instant que la GRV6 le permet, et que tout commence par le « baby scratch » : avant/arrière régulier sur un son, en mesure.

## Exercice de la leçon

1. Deck en pause : déplacez-vous à la jog et posez un point cue exactement sur un coup de kick (vérifiez en zoomant la waveform).
2. Deux morceaux au même BPM qui jouent : décalez volontairement l'un d'eux d'un petit coup de tranche, puis recalez-le à l'oreille au pitch bend. Répétez 10 fois.`,
      quiz: [
        {
          question: "Quelle est la différence entre le dessus et la tranche de la jog wheel ?",
          options: [
            "Le dessus stoppe la lecture (scratch), la tranche accélère/freine sans stopper (pitch bend)",
            "Aucune, les deux surfaces sont identiques",
            "Le dessus monte le volume, la tranche le baisse",
            "La tranche sert uniquement à faire défiler la bibliothèque",
          ],
          correctIndex: 0,
          explanation:
            "Dessus = main sur le vinyle (stoppe/scratch en mode VINYL) ; tranche = pitch bend pour recaler finement.",
        },
        {
          question: "Le morceau entrant est légèrement EN RETARD sur l'autre. Que faites-vous ?",
          options: [
            "Une petite impulsion de tranche vers l'avant pour l'accélérer brièvement",
            "On appuie sur CUE pour tout recommencer",
            "On monte son volume",
            "On change de morceau",
          ],
          correctIndex: 0,
          explanation:
            "Le pitch bend corrige les petits décalages : impulsions courtes et douces, à l'oreille.",
        },
        {
          question: "À quoi sert la jog wheel quand le deck est EN PAUSE ?",
          options: [
            "À déplacer précisément la tête de lecture, par exemple pour poser un point cue sur le kick",
            "À rien, elle est désactivée",
            "À régler le volume du casque",
            "À changer de playlist",
          ],
          correctIndex: 0,
          explanation:
            "À l'arrêt, la jog permet le repérage cran par cran — zoomez la waveform pour viser le premier coup de kick.",
        },
      ],
    },
    // ============================================================ 5
    {
      title: "Le tempo (10) : fader de pitch et calage à l'oreille",
      duration: 15,
      content: `Le long fader vertical au bord de chaque deck (10) règle la **vitesse** du morceau — donc son BPM. C'est l'outil du calage tempo, la compétence fondatrice du mix.

## Lire le fader

- Position **centrale (cran 0)** : le morceau joue à son BPM d'origine.
- Vers **le bas** : plus vite ; vers **le haut** : plus lent (convention des platines — vérifiez l'affichage BPM de votre logiciel en bougeant doucement le fader).
- La **plage** (range) est réglable dans le logiciel : ±6 %, ±10 %, ±16 %… Plus la plage est étroite, plus le fader est précis. En débutant : ±6 ou ±8 %.

## La méthode de calage manuel (sans SYNC)

Objectif : amener le morceau B au même BPM que le A, à l'oreille.

1. **Pré-écoutez B au casque** (chapitre Table de mixage, bouton 16).
2. Lancez B au casque en même temps qu'un temps fort de A.
3. Écoutez : les kicks « galopent » (tac-tac rapprochés) → les tempos diffèrent.
4. B traîne derrière A → **descendez** légèrement le fader (accélère). B court devant → remontez.
5. Recommencez par touches de plus en plus fines jusqu'à ce que les kicks se superposent plusieurs mesures d'affilée.
6. Les derniers micro-décalages se corrigent à la **tranche de la jog** (chapitre précédent).

Astuce : l'affichage BPM du logiciel vous aide à dégrossir (rapprochez les chiffres), mais la validation finale se fait TOUJOURS à l'oreille.

## Et la tonalité ?

Accélérer un morceau monte sa hauteur (comme un disque joué trop vite). Les logiciels proposent un **verrou tonal** (keylock/master tempo) qui garde la tonalité d'origine malgré le changement de vitesse. Au-delà de ±8 % environ, même verrouillé, le rendu se dégrade : restez dans des écarts raisonnables et choisissez des morceaux aux BPM proches.

## Exercice de la leçon

SYNC désactivé : prenez deux morceaux à 4-6 BPM d'écart. Calez B sur A à l'oreille, au casque, en moins de 60 secondes. Refaites l'exercice tous les jours cette semaine — c'est LE geste qui fait un DJ.`,
      quiz: [
        {
          question: "Que se passe-t-il quand le fader de tempo est au cran central ?",
          options: [
            "Le morceau joue à son BPM d'origine",
            "Le morceau est en pause",
            "Le volume est à 50 %",
            "Le morceau joue deux fois plus vite",
          ],
          correctIndex: 0,
          explanation: "Le cran 0 central = vitesse d'origine. Le fader ajoute ou retire un pourcentage de vitesse.",
        },
        {
          question: "Pourquoi choisir une plage de tempo étroite (±6 %) en débutant ?",
          options: [
            "Le fader est plus précis : chaque millimètre change moins le BPM",
            "Le son est plus fort",
            "C'est obligatoire avec un casque",
            "Pour désactiver le SYNC",
          ],
          correctIndex: 0,
          explanation:
            "Plus la plage est large, plus le moindre geste change le BPM : une plage étroite rend le calage manuel plus fin.",
        },
        {
          question: "À quoi sert le verrou tonal (keylock / master tempo) ?",
          options: [
            "À garder la tonalité d'origine du morceau quand on change sa vitesse",
            "À verrouiller le crossfader",
            "À empêcher de charger un autre morceau",
            "À bloquer le fader de tempo au centre",
          ],
          correctIndex: 0,
          explanation:
            "Sans verrou, accélérer monte la hauteur du morceau. Le keylock compense — dans la limite d'écarts raisonnables.",
        },
      ],
    },
    // ============================================================ 6
    {
      title: "La table de mixage : TRIM (11), EQ (12), CFX (13), faders (14-15) et casque (16)",
      duration: 20,
      content: `La colonne centrale est le cœur sonore de la GRV6. Chaque **tranche verticale** (CH1 à CH4) pilote une source, de haut en bas — le son la traverse exactement dans cet ordre.

## TRIM (11) — le gain d'entrée

Le potard du haut règle le **niveau d'entrée** de la voie. Objectif : que chaque morceau entre à niveau égal (regardez les vumètres du logiciel/contrôleur : visez le haut du vert, jamais le rouge). Un morceau trop faible ou trop fort par rapport à l'autre rend tout mix bancal — réglez le TRIM À CHAQUE nouveau morceau, AVANT de le faire entrer.

## L'égaliseur 3 bandes (12) — HI, MID, LOW

Trois potards par voie : aigus, médiums, **basses**. Au centre : neutre. L'usage n°1 en mix :

> **Une seule basse à la fois.** Pendant une transition, les LOW du morceau entrant restent coupées ; au moment de la bascule, on échange : LOW de A coupées, LOW de B ouvertes, d'un geste franc.

Deux kicks/basses qui jouent ensemble = bouillie sonore. Cette règle vaut sur tous les styles.

## CFX (13) — le filtre couleur

Le gros potard sous l'EQ (cerclé de rose sur le schéma) combine deux filtres :

- vers la **gauche** : filtre passe-bas (le morceau devient sourd, étouffé) ;
- vers la **droite** : filtre passe-haut (les basses s'évaporent, le son s'affine) ;
- au **centre (cran)** : aucun effet.

C'est l'outil de transition le plus musical qui soit : fermer doucement A au filtre pendant que B entre, puis rouvrir B… Entraînez-vous à toujours revenir au cran central après usage.

## Faders de voie (14) et crossfader (15)

- Le **fader vertical** de chaque tranche dose le volume de SA voie : c'est votre réglage principal pendant les transitions.
- Le **crossfader** horizontal glisse entre gauche et droite. En mix « club », on le laisse souvent au centre et on travaille aux faders de voie ; il devient essentiel pour le scratch et les cuts.

## La pré-écoute casque (16) — le secret du métier

Le bouton **CUE casque** de chaque tranche (sous les faders) envoie cette voie dans votre casque, **sans toucher à ce que le public entend**. La zone CASQUE (en haut à droite du mixer) règle le volume du casque et le mélange entre pré-écoute et master. Le flux de travail permanent du DJ :

1. CUE casque de la voie du prochain morceau activé ;
2. calage tempo + point de départ, entièrement au casque ;
3. seulement quand c'est prêt : on fait entrer le morceau aux faders.

## Exercice de la leçon

Faites une transition complète en appliquant TOUT : TRIM de B réglé, calage au casque, entrée de B fader monté progressivement avec LOW coupées, échange des basses d'un geste, sortie de A au fader, CFX pour habiller. Objectif : que personne ne puisse dire OÙ le morceau a changé.`,
      quiz: [
        {
          question: "Quelle est la règle d'or de l'égaliseur en transition ?",
          options: [
            "Une seule basse à la fois : on échange les LOW d'un geste franc au moment de la bascule",
            "Toujours monter les aigus des deux morceaux",
            "Couper les médiums en permanence",
            "Mettre tous les potards à fond",
          ],
          correctIndex: 0,
          explanation:
            "Deux basses simultanées saturent le bas du spectre : LOW de l'entrant coupées jusqu'à l'échange.",
        },
        {
          question: "Que fait le potard CFX tourné vers la droite ?",
          options: [
            "Filtre passe-haut : les basses s'évaporent progressivement",
            "Filtre passe-bas : le son devient sourd",
            "Il monte le volume général",
            "Il active le SYNC",
          ],
          correctIndex: 0,
          explanation:
            "Droite = passe-haut (coupe le bas), gauche = passe-bas (coupe le haut), centre cranté = neutre.",
        },
        {
          question: "À quoi sert le bouton CUE casque d'une tranche (16) ?",
          options: [
            "À écouter cette voie au casque sans que le public l'entende",
            "À couper le son de la salle",
            "À enregistrer le mix",
            "À doubler le volume de la voie",
          ],
          correctIndex: 0,
          explanation:
            "C'est la pré-écoute : tout le travail de préparation (calage, repérage) se fait au casque, public inconscient.",
        },
      ],
    },
    // ============================================================ 7
    {
      title: "Pads (7-8), boucles (9) et Beat FX (17)",
      duration: 20,
      content: `Les 8 pads sous chaque jog sont vos « raccourcis créatifs ». Leur comportement dépend du **mode** choisi avec les petits boutons au-dessus (8).

## Mode HOT CUE — vos marque-pages

Chaque pad mémorise un instant précis du morceau :

- pad sur un emplacement vide → **pose** un hot cue à l'endroit de lecture ;
- pad sur un emplacement occupé → **saute** instantanément à ce point ;
- SHIFT + pad → **supprime** le hot cue.

Routine conseillée (cohérente sur toute la bibliothèque) : pad 1 = premier kick de l'intro, pad 2 = premier drop, pad 3 = début du break, pad 4 = l'outro. Vous retrouvez n'importe quelle région en une pression.

## Mode BEAT JUMP — se déplacer sans casser la grille

Saute en avant ou en arrière d'un nombre fixe de temps (4, 8, 16, 32…) en RESTANT calé : parfait pour rattraper une intro trop courte ou rallonger une préparation — le morceau reste synchronisé.

## Mode SAMPLER — jouer des sons par-dessus

Chaque pad déclenche un son court (impact, voix, riser) par-dessus le mix, avec le volume dédié du logiciel. À doser avec parcimonie : un sample bien placé marque les esprits, dix samples fatiguent tout le monde.

## Mode PAD FX — des effets à la pression

Chaque pad applique un effet tant qu'il est maintenu (écho, filtre, roll…). Idéal pour ponctuer une fin de phrase sans toucher à la section Beat FX.

## La section LOOP (9) — boucler une phrase

En haut de chaque deck :

- **AUTO** : pose instantanément une boucle calée (4 ou 8 temps par défaut), à diviser/doubler ensuite ;
- **IN / OUT** : boucle manuelle — IN au point d'entrée, OUT au point de sortie.

Usage roi du débutant : **sécuriser une fin de morceau**. Une boucle de 8 temps posée sur l'outro de A vous donne tout le temps nécessaire pour faire entrer B proprement — A ne se terminera jamais « dans votre dos ».

## BEAT FX (17) — les effets calés au tempo

La section d'effets du mixer (écho, delay, reverb…) s'applique à la voie choisie, avec une durée exprimée **en temps musicaux** (1/2, 1, 2, 4 temps) — c'est ce qui rend l'effet musical. L'indispensable : l'**écho de sortie** (echo out) : au moment de sortir A, coupez son fader avec l'écho actif — la queue d'écho remplit l'espace pendant que B prend la place. Sortie élégante garantie.

## Exercice de la leçon

1. Posez vos 4 hot cues standards sur 5 morceaux.
2. Posez une boucle AUTO de 8 temps sur une outro, puis divisez-la à 4 et 2 temps en rythme.
3. Faites une sortie complète à l'écho (echo out) sur une fin de phrase.`,
      quiz: [
        {
          question: "Que fait un pad en mode HOT CUE sur un emplacement déjà occupé ?",
          options: [
            "La lecture saute instantanément au point mémorisé",
            "Le hot cue est supprimé",
            "Le morceau se met en pause",
            "Une boucle de 8 temps démarre",
          ],
          correctIndex: 0,
          explanation: "Pad vide = poser, pad occupé = sauter, SHIFT + pad = supprimer.",
        },
        {
          question: "Quel est l'usage « roi » de la boucle AUTO pour un débutant ?",
          options: [
            "Sécuriser la fin du morceau sortant pour avoir le temps de faire entrer le suivant",
            "Faire monter le volume automatiquement",
            "Supprimer les basses du morceau",
            "Changer la tonalité du morceau",
          ],
          correctIndex: 0,
          explanation:
            "Une boucle posée sur l'outro empêche le morceau de se terminer « dans votre dos » pendant la transition.",
        },
        {
          question: "Pourquoi les Beat FX sont-ils réglés en temps musicaux (1/2, 1, 2, 4 temps) ?",
          options: [
            "Pour que l'effet reste calé au tempo du morceau et sonne musical",
            "Pour économiser la batterie du contrôleur",
            "Parce que les secondes n'existent pas en musique",
            "Pour limiter le volume de l'effet",
          ],
          correctIndex: 0,
          explanation:
            "Un écho d'une durée d'un temps rebondit en rythme : c'est le calage musical qui rend l'effet agréable.",
        },
      ],
    },
    // ============================================================ 8
    {
      title: "Groove Circuit (18) et votre première session complète",
      duration: 20,
      content: `Dernier chapitre : la signature de la GRV6, puis la mise en pratique de TOUT le cours.

## Groove Circuit (18) — la particularité de la GRV6

La section encadrée de rose au bas du mixer est ce qui distingue la DDJ-GRV6 des autres contrôleurs de sa gamme : elle permet de **déclencher des boucles de batterie intégrées** par-dessus votre mix et de les substituer aux éléments rythmiques du morceau en cours, pour personnaliser un passage ou relancer l'énergie sans changer de titre.

Ce qu'il faut en retenir en débutant :

- c'est un outil **créatif**, à travailler APRÈS les fondamentaux (calage, EQ, phrasé) — un Groove Circuit mal calé n'embellit rien ;
- les boucles déclenchées sont **calées au tempo** de votre session : posez-les sur des débuts de phrases, comme tout le reste ;
- commencez par UNE utilisation simple : maintenir une boucle de batterie pendant une transition pour unifier deux morceaux aux grooves différents.

*Les fonctions précises de chaque bouton de cette section (choix des kits, parts de batterie, modes) varient selon le logiciel et ses mises à jour : explorez-les avec le manuel officiel AlphaTheta sous la main — c'est l'occasion parfaite d'appliquer le réflexe « que fait ce bouton, et que fait-il avec SHIFT ? ».*

## Votre première session complète (la routine)

Mettez bout à bout tout le cours — c'est votre check-list de départ, à suivre dans l'ordre :

1. **Préparation** (leçon 2) : playlist courte prête, morceaux analysés.
2. **Premier morceau** (leçon 3) : point cue sur le premier temps fort, TRIM réglé, lancé sur PLAY.
3. **Pendant qu'il joue** (leçons 5-6) : prochain morceau chargé, pré-écoute casque, TRIM réglé, tempo calé (SYNC autorisé — mais refaites-le à l'oreille une fois sur deux).
4. **Transition** (leçons 6-7) : entrée de B en début de phrase, LOW coupées, montée progressive, échange des basses d'un geste, sortie de A au fader ou à l'echo out.
5. **Sécurité** (leçon 7) : boucle AUTO sur l'outro de A si vous avez besoin de temps.
6. **Répétez** — 30 minutes par jour battent 4 heures le dimanche.

## Les 5 erreurs du débutant (à afficher au mur)

1. Jouer sans pré-écoute casque (tout en direct devant le public).
2. Oublier le TRIM → morceaux à niveaux inégaux.
3. Deux basses en même temps.
4. Lancer le morceau entrant au milieu d'une phrase.
5. Laisser un filtre CFX ou un effet actif sans s'en rendre compte — revenez toujours au neutre.

## Exercice final

Enregistrez un mini-set de 15 minutes (4 morceaux) avec votre logiciel. Réécoutez-le au calme en notant chaque transition : niveau égal ? basses propres ? phrasé respecté ? Recommencez une semaine plus tard et comparez — le progrès s'entend.`,
      quiz: [
        {
          question: "Que permet la section Groove Circuit de la GRV6 ?",
          options: [
            "Déclencher des boucles de batterie intégrées, calées au tempo, par-dessus le mix",
            "Régler la luminosité des pads",
            "Remplacer le crossfader",
            "Connecter deux ordinateurs en même temps",
          ],
          correctIndex: 0,
          explanation:
            "C'est la signature de la GRV6 : des éléments rythmiques intégrés pour personnaliser un passage — à poser sur des débuts de phrases.",
        },
        {
          question: "Dans la routine de session, que fait-on PENDANT que le premier morceau joue ?",
          options: [
            "On prépare le suivant au casque : chargement, TRIM, calage tempo",
            "On attend la fin du morceau pour commencer à chercher le suivant",
            "On monte le volume master progressivement",
            "On pose des samples toutes les 8 mesures",
          ],
          correctIndex: 0,
          explanation:
            "Le DJ travaille toujours « un morceau en avance », au casque, pendant que le public écoute le morceau en cours.",
        },
        {
          question: "Laquelle de ces situations est une erreur classique de débutant ?",
          options: [
            "Laisser les basses des deux morceaux jouer en même temps pendant la transition",
            "Poser le point cue sur le premier temps fort",
            "Régler le TRIM avant de faire entrer un morceau",
            "Revenir au cran central du CFX après usage",
          ],
          correctIndex: 0,
          explanation:
            "Deux basses simultanées = bouillie sonore. Les trois autres réponses sont au contraire les bons réflexes du cours.",
        },
      ],
    },
  ],
};

export default courseData;
