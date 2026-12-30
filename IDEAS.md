# DECKLAB — IDEAS

Réservoir d'idées pour les évolutions futures du projet.

## Règles

- Toute nouvelle idée (proposée par Claude ou par le propriétaire du projet) est consignée ici avant tout développement.
- Une idée n'est intégrée à la ROADMAP qu'après validation explicite du propriétaire du projet.
- Aucune idée ne doit être développée tant qu'elle n'a pas le statut « Acceptée » ET n'a pas été reportée dans ROADMAP.md.
- Statuts autorisés : **À étudier** · **Acceptée** · **Refusée** · **Reportée**.
- Identifiants : `IDEA-001`, `IDEA-002`, etc. (séquentiels, jamais réutilisés).

## Modèle de fiche

```markdown
### IDEA-XXX — Titre court

- **Date** : AAAA-MM-JJ
- **Description** : …
- **Module concerné** : …
- **Intérêt pour les utilisateurs** : …
- **Potentiel commercial** : …
- **Complexité estimée** : Faible / Moyenne / Élevée / Très élevée
- **Statut** : Acceptée (validée par le propriétaire et livrée le 2026-12-23 — DEC-033)
```

## Idées

### IDEA-001 — Détection automatique de BPM d'un fichier

- **Date** : 2026-12-23
- **Description** : Glisser un fichier audio, l'outil détecte le BPM automatiquement (analyse d'énergie/autocorrélation via Web Audio, 100 % local). Complément naturel du Tap BPM, mêmes composants FilePicker/waveform que les outils existants.
- **Module concerné** : DJ Tools.
- **Intérêt pour les utilisateurs** : taguer rapidement des téléchargements sans ouvrir un logiciel DJ.
- **Potentiel commercial** : renforce l'offre Free (acquisition) ; brique réutilisable pour le Library Manager (§4.3).
- **Complexité estimée** : Moyenne.
- **Statut** : Acceptée (validée par le propriétaire et livrée le 2026-12-23 — DEC-033)

### IDEA-002 — Détection de tonalité (clé Camelot) d'un fichier

- **Date** : 2026-12-23
- **Description** : Analyse chromatique locale d'un fichier audio pour estimer sa tonalité et l'afficher en notation Camelot/Open Key, avec renvoi vers la roue Camelot. Précision honnêtement annoncée (estimation).
- **Module concerné** : DJ Tools.
- **Intérêt pour les utilisateurs** : clé indispensable au mix harmonique, rarement présente dans les tags des téléchargements gratuits.
- **Potentiel commercial** : fort différenciateur Free ; brique réutilisable (Library Manager, Mashup Finder).
- **Complexité estimée** : Élevée.
- **Statut** : Acceptée (validée par le propriétaire et livrée le 2026-12-23 — DEC-033)

### IDEA-003 — Convertisseur de notations de clés (Camelot ↔ Open Key ↔ classique)

- **Date** : 2026-12-23
- **Description** : Table interactive de correspondance entre notations (8A ↔ 1m ↔ La mineur), avec recherche. Aucune dépendance, purement local.
- **Module concerné** : DJ Tools.
- **Intérêt pour les utilisateurs** : Rekordbox, Serato et Traktor n'utilisent pas la même notation.
- **Potentiel commercial** : faible directement, mais SEO et complétude de la boîte à outils.
- **Complexité estimée** : Faible.
- **Statut** : Acceptée (validée par le propriétaire et livrée le 2026-12-23 — DEC-033)

### IDEA-004 — Générateur de tracklist horodatée

- **Date** : 2026-12-23
- **Description** : Saisie simple (ou import CSV des outils existants) → tracklist formatée « 00:00 Artiste – Titre » prête à coller sous un mix (Mixcloud, SoundCloud, YouTube), export texte/CSV.
- **Module concerné** : DJ Tools.
- **Intérêt pour les utilisateurs** : corvée récurrente de tout DJ qui publie ses mixes.
- **Potentiel commercial** : trafic récurrent ; passerelle naturelle vers la communauté et les profils DJ.
- **Complexité estimée** : Faible.
- **Statut** : Acceptée (validée par le propriétaire et livrée le 2026-12-23 — DEC-033)

### IDEA-005 — Minuteur de set (timer de prestation)

- **Date** : 2026-12-23
- **Description** : Compte à rebours plein écran pensé cabine : durée du set, alertes discrètes (mi-set, 10 min, 5 min), gros affichage mono lisible de loin, écran maintenu allumé (Wake Lock).
- **Module concerné** : DJ Tools.
- **Intérêt pour les utilisateurs** : finir à l'heure est une exigence professionnelle récurrente (passage de relais entre DJs).
- **Potentiel commercial** : fidélisation ; cohérent avec le positionnement « outils de pro ».
- **Complexité estimée** : Faible.
- **Statut** : Acceptée (validée par le propriétaire et livrée le 2026-12-23 — DEC-033)

### IDEA-006 — Analyse de loudness (LUFS) d'un fichier

- **Date** : 2026-12-23
- **Description** : Mesure locale du loudness intégré (LUFS), du pic réel et de la plage dynamique d'un fichier, avec repères par usage (club, streaming). Complète la normalisation de pic existante.
- **Module concerné** : DJ Tools (préfigure le Mix Analyzer §4.8).
- **Intérêt pour les utilisateurs** : comprendre pourquoi un morceau « sonne moins fort » et préparer des mixes propres.
- **Potentiel commercial** : passerelle vers le Mix Analyzer (offre payante).
- **Complexité estimée** : Moyenne.
- **Statut** : Acceptée (validée par le propriétaire et livrée le 2026-12-23 — DEC-033)

### IDEA-007 — Calculateur de cachet DJ

- **Date** : 2026-12-23
- **Description** : Estimation d'un devis de prestation : durée, préparation, déplacement, matériel apporté, majorations (horaires de nuit, jours fériés) → fourchette de cachet et récapitulatif exportable. Purement indicatif, sans conseil juridique.
- **Module concerné** : DJ Tools (passerelle vers DJ Booking §6).
- **Intérêt pour les utilisateurs** : les débutants sous-facturent faute de repères.
- **Potentiel commercial** : fort lien avec DJ Booking (tarif indicatif du profil pré-rempli).
- **Complexité estimée** : Moyenne.
- **Statut** : Acceptée (validée par le propriétaire et livrée le 2026-12-23 — DEC-033)

### IDEA-008 — Avis sur les formations de l'Academy

- **Date** : 2026-12-23
- **Description** : Permettre aux élèves ayant suivi une formation de la noter et de laisser un retour (étoiles + commentaire), affichés sur le catalogue et les fiches cours — comme le fait digitalpainting.school (4,9/5, nombre d'avis). Non repris dans la refonte DEC-035 pour ne pas afficher de faux signaux tant que le système n'existe pas.
- **Module concerné** : DJ Academy.
- **Intérêt pour les utilisateurs** : preuve sociale pour choisir une formation ; retours pour améliorer les contenus.
- **Potentiel commercial** : crédibilise l'Academy (socle des abonnements DJ Plus).
- **Complexité estimée** : Moyenne (réutilise les patterns du module Avis établissements — DEC-034).
- **Statut** : À étudier

### IDEA-009 — Abonnement mensuel dédié à l'Academy

- **Date** : 2026-12-23 (proposée par le propriétaire)
- **Description** : Une offre mensuelle « Academy » donnant accès à l'intégralité des formations, distincte des offres DJ Plus/Pro (qui l'incluraient). Implique d'introduire un palier gratuit limité (ex. les 2 premières leçons de chaque cours en accès libre) — aujourd'hui tout est gratuit. Prix configurable dans l'admin (tarifs non définis), paiement via l'intégration MobuPay existante (abonnement 30 jours, rappels/expiration déjà en place).
- **Module concerné** : Monétisation + DJ Academy.
- **Intérêt pour les utilisateurs** : un prix d'entrée bas pour ceux qui ne veulent QUE se former.
- **Potentiel commercial** : première brique de revenus récurrents ; les 9 formations publiées (16 h) constituent déjà un catalogue vendable.
- **Complexité estimée** : Moyenne (verrouillage par offre dans academyController + offre Plan + homepage).
- **Statut** : Acceptée — livrée le 2026-12-23 (DEC-037)

### IDEA-010 — Crédits IA par abonnement, rechargeables à l'usage

- **Date** : 2026-12-23 (proposée par le propriétaire)
- **Description** : Remplacer les quotas journaliers fixes des fonctions IA/serveur (AI Set Builder 10/jour, Stems 3/jour, futurs Coach IA et Mix Analyzer) par un **solde de crédits** : chaque offre inclut un quota mensuel de crédits (configurable par offre dans l'admin), chaque action a un coût en crédits (configurable : ex. 1 génération de set = 1 crédit, 1 séparation de stems = 5 crédits). Quota épuisé → l'utilisateur n'est pas bloqué : il **achète un pack de recharge** (paiement MobuPay à l'acte). Garde-fous financiers : débit AVANT le lancement du traitement (remboursé en cas d'échec technique), jamais de solde négatif, packs payés d'avance et tarifés au-dessus du coût marginal (API Claude + CPU) — le propriétaire ne peut pas perdre d'argent.
- **Module concerné** : Monétisation + AI Set Builder + DJ Tools (stems) + futurs modules IA.
- **Intérêt pour les utilisateurs** : jamais bloqué net ; les gros consommateurs paient leur usage.
- **Potentiel commercial** : aligne le revenu sur les coûts variables (IA/CPU) ; upsell naturel vers les offres supérieures.
- **Complexité estimée** : Élevée (modèle de solde + journal de transactions, service de débit/remboursement, reset mensuel, packs, UI solde, admin).
- **Statut** : Acceptée — livrée le 2026-12-23 (DEC-037)

### IDEA-011 — PWA : installer DeckLab sur mobile

- **Date** : 2026-12-23
- **Description** : Transformer le frontend en Progressive Web App : installable sur l'écran d'accueil (mobile/desktop), icône et splash DeckLab, cache des outils 100 % locaux pour un usage hors ligne en cabine (minuteur, Camelot, calculateurs). CRA supporte le service worker nativement.
- **Module concerné** : Transverse frontend.
- **Intérêt pour les utilisateurs** : les outils de cabine accessibles comme une app, même sans réseau.
- **Potentiel commercial** : rétention et usage quotidien, différenciateur avant les apps natives.
- **Complexité estimée** : Faible à Moyenne.
- **Statut** : Acceptée — livrée le 2026-12-23 (DEC-041)

### IDEA-012 — E-mails de cycle de vie (relances et nouveautés)

- **Date** : 2026-12-23
- **Description** : E-mails automatiques via le SMTP existant : relance de progression Academy (« ta leçon suivante t'attend »), annonce de nouveau cours publié, récap des nouvelles offres de prestations correspondant au profil DJ. Avec désinscription par catégorie (conformité).
- **Module concerné** : Transverse (notifications).
- **Intérêt pour les utilisateurs** : revenir au bon moment.
- **Potentiel commercial** : rétention — le levier le moins cher qui existe.
- **Complexité estimée** : Moyenne.
- **Statut** : Acceptée — livrée le 2026-12-23 (DEC-042, avec newsletter publique et campagnes admin)

### IDEA-013 — DeckLab Live Requests : demandes du public par QR code

- **Date** : 2026-12-23
- **Description** : Le DJ (ou l'établissement) affiche un QR code en soirée ; le public le scanne et propose des titres / vote pour les demandes des autres, SANS créer de compte. Le DJ voit la file en direct dans un « mode cabine » plein écran (avec le minuteur de set). Options : filtres anti-doublons, modération d'un geste, clôture des demandes. Techniquement : session de soirée à code court, polling (socket.io plus tard), page publique mobile ultra-légère.
- **Module concerné** : Nouveau (DJ Tools pro / établissements).
- **Intérêt pour les utilisateurs** : le public participe (mariages, bars, clubs généralistes) ; le DJ lit sa piste en données réelles.
- **Potentiel commercial** : ÉNORME viralité — chaque soirée expose DeckLab à tout le public présent (QR = acquisition gratuite). Fonction premium naturelle (DJ Pro / Établissement Premium).
- **Complexité estimée** : Moyenne.
- **Statut** : Acceptée — livrée le 2026-12-23 (DEC-044)

### IDEA-014 — Matching intelligent offres ↔ DJs (alertes de gigs)

- **Date** : 2026-12-23
- **Description** : À la publication d'une offre de prestation, notification + e-mail automatiques aux DJs dont le profil correspond (styles musicaux, zone géographique, mobilité, niveau). Côté établissement : liste de DJs suggérés classés par score de correspondance dès la création de l'offre. Score simple v1 (styles communs, distance, expérience), explicable.
- **Module concerné** : DJ Booking.
- **Intérêt pour les utilisateurs** : les DJs ne ratent plus une offre pertinente ; les établissements reçoivent des candidatures qualifiées.
- **Potentiel commercial** : c'est LE moteur du marketplace — la valeur qui justifie les abonnements des deux côtés.
- **Complexité estimée** : Moyenne.
- **Statut** : Acceptée — livrée le 2026-12-23 (DEC-046)

### IDEA-015 — Coach IA personnel (mentor DJ)

- **Date** : 2026-12-23
- **Description** : Chat coach propulsé par Claude qui CONNAÎT l'élève : progression Academy (cours, QCM), analyses Mix Analyzer, niveau déclaré — et produit plans d'entraînement hebdomadaires personnalisés, réponses techniques, choix du prochain cours. Prévu au cadrage (« Coach IA », offre DJ Plus §9). Consommateur de crédits ; contexte = données DeckLab uniquement.
- **Module concerné** : DJ Academy / IA.
- **Intérêt pour les utilisateurs** : un prof de DJ dans la poche, qui suit VRAIMENT ta progression.
- **Potentiel commercial** : l'argument n°1 de l'abonnement DJ Plus ; différenciateur fort face aux écoles vidéo classiques.
- **Complexité estimée** : Moyenne (briques IA et données déjà en place).
- **Statut** : Acceptée — livrée le 2026-12-23 (DEC-047)

### IDEA-016 — Gamification : XP, badges, défis hebdomadaires et séries

- **Date** : 2026-12-23
- **Description** : Points d'XP (leçons validées, QCM réussis, outils utilisés, jours consécutifs d'entraînement), niveaux de DJ (Rookie → Resident → Headliner…), badges de compétences, **défi de la semaine** (ex. « enchaîne 3 titres en restant dans 7A/8A, valide le QCM éclair ») et séries (streaks) visibles sur le profil public. Challenges prévus au cadrage (§4.1, §4.9).
- **Module concerné** : Academy + Communauté + profils.
- **Intérêt pour les utilisateurs** : revenir chaque jour, progression visible et valorisable.
- **Potentiel commercial** : rétention massive (le levier des Duolingo & co), profils plus riches pour le booking.
- **Complexité estimée** : Moyenne à Élevée.
- **Statut** : Acceptée — livrée le 2026-12-23 (DEC-048)

### IDEA-017 — EPK automatique : le press kit du DJ en un clic

- **Date** : 2026-12-23
- **Description** : Génération automatique d'un **press kit professionnel** à partir du profil DeckLab (bio réécrite par IA, styles, expérience, références, stats réelles de la plateforme, QR vers le profil public) — page publique partageable élégante + export PDF. Badge « Disponible pour booking » embarquable (lien bio Instagram).
- **Module concerné** : DJ Booking / profils.
- **Intérêt pour les utilisateurs** : démarcher les établissements avec un dossier pro sans savoir faire de la mise en page.
- **Potentiel commercial** : chaque EPK partagé est une publicité DeckLab ; fonction DJ Pro évidente.
- **Complexité estimée** : Moyenne.
- **Statut** : Acceptée — livrée le 2026-12-23 (DEC-049)

### IDEA-018 — Analyseur de bibliothèque web (mini Library Manager)

- **Date** : 2026-12-23
- **Description** : Glisser un DOSSIER entier de morceaux dans le navigateur (File System Access API) : analyse en masse 100 % locale (BPM, clé Camelot, loudness, durée — briques analysis.js), détection de doublons par empreinte simple, tableau triable, export CSV/playlist ordonnée. Préfigure l'application desktop du cadrage (§4.3) sans installation.
- **Module concerné** : DJ Tools / Music Library Manager.
- **Intérêt pour les utilisateurs** : taguer une bibliothèque entière gratuitement, sans logiciel.
- **Potentiel commercial** : aimant à inscriptions (« analyse 500 titres gratuitement ») ; pont vers DJ Plus.
- **Complexité estimée** : Élevée (performance sur gros volumes, workers).
- **Statut** : Acceptée — livrée le 2026-12-23 (DEC-051)

### IDEA-019 — Concours de mix mensuel DeckLab

- **Date** : 2026-12-23
- **Description** : Chaque mois, un thème (« 20 minutes 100 % zouk rétro », « transition 90 → 174 BPM »…). Les participants soumettent un lien de mix (SoundCloud/Mixcloud — pas d'hébergement coûteux), la communauté vote, le Mix Analyzer fournit un volet technique objectif. Gagnant : badge, mise en avant homepage/newsletter, visibilité auprès des établissements.
- **Module concerné** : Communauté + Academy.
- **Intérêt pour les utilisateurs** : se mesurer, se montrer, progresser avec un objectif.
- **Potentiel commercial** : rendez-vous récurrent qui ramène tout le monde chaque mois ; contenu newsletter naturel.
- **Complexité estimée** : Moyenne (modération nécessaire).
- **Statut** : Acceptée — livrée le 2026-12-23 (DEC-050)

### IDEA-020 — Mode cabine (performance mode)

- **Date** : 2026-12-23
- **Description** : Un écran unique plein écran pensé pour la soirée : minuteur de set géant, demandes du public en direct (IDEA-013), pense-bête du plan de soirée (blocs d'énergie du cours « Mixer en soirée »), notes rapides, écran maintenu allumé. La PWA (DEC-041) le rend installable sur tablette/téléphone posé en cabine.
- **Module concerné** : DJ Tools.
- **Intérêt pour les utilisateurs** : DeckLab devient un outil DU set, pas seulement d'avant/après.
- **Potentiel commercial** : usage hebdomadaire garanti pour tout DJ actif = rétention.
- **Complexité estimée** : Faible à Moyenne (assemblage de briques existantes).
- **Statut** : Acceptée — livrée le 2026-12-23 (DEC-045)

### IDEA-021 — Temps réel : socket.io + notifications push

- **Date** : 2026-12-23
- **Description** : Remplacer le polling (rafraîchissement toutes les 4-7 s) par du temps réel socket.io sur les modules vivants : Live Requests (file, écran de salle et mode cabine instantanés), messagerie, notifications. Compléter avec les notifications push Web (la PWA DEC-041 le permet) : nouvelle candidature, nouveau message, alerte de gig correspondant au profil — même app fermée. Le dossier `backend/socket/` est déjà prévu par le cadrage (§17).
- **Module concerné** : Live Requests, Messagerie, Notifications, Booking.
- **Intérêt pour les utilisateurs** : réactivité « app native » en soirée ; plus besoin d'avoir l'onglet ouvert pour être alerté.
- **Potentiel commercial** : réduit la charge serveur (moins de requêtes) ; le push ramène les utilisateurs sur la plateforme = rétention.
- **Complexité estimée** : Moyenne à Élevée (infra socket + service worker push + clés VAPID).
- **Statut** : Acceptée — livrée le 2026-12-23 (DEC-063 — temps réel en SSE natif sans dépendance ; notifications push Web reportées : nécessitent la dépendance `web-push` à valider)

### IDEA-022 — Chantier « Go Live » : mise en production sérieuse

- **Date** : 2026-12-23
- **Description** : Tout ce qui sépare le projet d'un lancement public : nom de domaine + HTTPS, hébergement (serveur ou PaaS), régénération de TOUTES les clés/secrets (MobuPay, Claude, JWT, SMTP), sauvegardes MongoDB automatiques et testées, monitoring d'erreurs (type Sentry) + alerte si le serveur tombe, environnement de staging séparé de la production, procédure de déploiement reproductible, page de statut/maintenance.
- **Module concerné** : Infrastructure (transverse).
- **Intérêt pour les utilisateurs** : fiabilité, sécurité, confiance.
- **Potentiel commercial** : préalable indispensable à toute acquisition de clients payants — on ne vend pas d'abonnement sur un localhost.
- **Complexité estimée** : Moyenne (surtout de la configuration et des choix d'hébergeur à valider ensemble).
- **Statut** : Reportée (décision du propriétaire du 2026-12-23 : « on fera la mise en ligne plus tard, on crée d'abord une app solide »)

### IDEA-023 — Abonnements récurrents et facturation

- **Date** : 2026-12-23
- **Description** : Passer des paiements ponctuels à un vrai cycle d'abonnement : renouvellement automatique (ou à défaut relance à J-7/J-1 avec lien de paiement), rétrogradation automatique vers Free à l'échéance non payée (déjà partiellement géré), factures PDF téléchargeables depuis le profil, historique de facturation, codes promo, période d'essai configurable depuis l'admin.
- **Module concerné** : Monétisation (DEC-037), Admin.
- **Intérêt pour les utilisateurs** : transparence (factures), continuité de service.
- **Potentiel commercial** : le récurrent est le cœur du modèle SaaS — sans lui, chaque mois il faut reconquérir chaque abonné.
- **Complexité estimée** : Élevée (dépend des capacités de MobuPay en récurrent ; sinon cycle de relances maison).
- **Statut** : Acceptée — livrée le 2026-12-23 (DEC-058 — relances e-mail J-7/J-1, factures, codes promo, essai configurable ; prélèvement automatique non disponible chez MobuPay)

### IDEA-024 — SEO et partage social des pages publiques

- **Date** : 2026-12-23
- **Description** : Rendre DeckLab visible sur Google et beau à partager : pré-rendu des pages publiques (blog, cours, fiches établissements, profils DJs, concours), balises title/description par page, Open Graph + Twitter Cards (aperçus riches quand on partage un lien), sitemap.xml, données structurées (cours, événements, avis), optimisation Lighthouse (images, lazy loading, cache).
- **Module concerné** : Frontend (transverse), Blog, Academy, DJ Map, Booking.
- **Intérêt pour les utilisateurs** : trouver DeckLab en cherchant « cours DJ gratuit », « matériel CDJ-3000 »…
- **Potentiel commercial** : trafic organique = acquisition gratuite et durable ; le blog et les cours déjà écrits sont un actif SEO inexploité (CRA sert aujourd'hui une page vide aux robots).
- **Complexité estimée** : Moyenne à Élevée (le pré-rendu avec CRA demande un choix technique à valider : prerender au build ou rendu serveur léger — sans migration vers Next.js, exclue par le cadrage).
- **Statut** : Acceptée — livrée le 2026-12-23 (DEC-062 — rendu dynamique des métadonnées côté Express en production, sitemap, robots, titres SPA)

### IDEA-025 — Academy v3 : vidéo, certificats et parcours guidés

- **Date** : 2026-12-23
- **Description** : Passer l'Academy du texte à l'expérience école complète : hébergement et lecture vidéo des leçons (upload admin, streaming, reprise là où on s'est arrêté), certificat PDF nominatif à la fin d'un cours (avec vérification par QR/lien), parcours guidés par objectif (« De zéro à premier set », « Spécialisation scratch ») enchaînant plusieurs cours, et quiz de positionnement initial qui recommande un parcours.
- **Module concerné** : DJ Academy.
- **Intérêt pour les utilisateurs** : la vidéo est le format attendu pour apprendre le DJing ; le certificat valorise l'effort (partage LinkedIn/réseaux).
- **Potentiel commercial** : justifie pleinement l'abonnement Academy (DEC-037) ; les certificats partagés font connaître la plateforme.
- **Complexité estimée** : Élevée (stockage/streaming vidéo à dimensionner ; génération PDF côté serveur).
- **Statut** : Acceptée — livrée le 2026-12-23 (DEC-059 — vidéos de leçons, reprise, certificats vérifiables, parcours guidés)

### IDEA-026 — Contenu bilingue FR/EN (cours, blog, e-mails)

- **Date** : 2026-12-23
- **Description** : L'interface est déjà FR/EN mais tout le contenu (7 cours, articles, e-mails, légal) n'existe qu'en français. Chantier : modèle de contenu traduisible (champs par langue sur Course, Article, templates e-mail), bascule automatique selon la langue de l'utilisateur avec repli FR, écran admin de traduction côte à côte, et traduction effective des contenus existants (l'IA peut préparer des brouillons, relus avant publication).
- **Module concerné** : Academy, Blog, E-mails, Légal (transverse).
- **Intérêt pour les utilisateurs** : ouvre la plateforme aux DJs non francophones.
- **Potentiel commercial** : condition de l'ambition internationale du cadrage (§12) ; multiplie le marché adressable.
- **Complexité estimée** : Élevée (touche les modèles, l'admin et tout le contenu).
- **Statut** : Acceptée — livrée le 2026-12-23 (DEC-060 — modèle de traductions + brouillons IA par cours/article, relecture admin)

### IDEA-027 — DJ Map v2 : couverture mondiale des établissements

- **Date** : 2026-12-23
- **Description** : La carte est belle mais presque vide — chantier données : import d'établissements depuis des sources ouvertes et autorisées (OpenStreetMap : clubs, bars, salles — licence ODbL à respecter avec attribution), formulaire de contribution communautaire avec file de modération (prévu au cadrage §5.2), photos des lieux sur les fiches carte, bouton itinéraire (ouvre l'app de navigation), recherche « autour de moi », et déduplication/vérification des fiches importées.
- **Module concerné** : DJ Map, Admin (modération).
- **Intérêt pour les utilisateurs** : une carte utile dès la première visite, partout dans le monde.
- **Potentiel commercial** : la densité de fiches est LE prérequis pour vendre la revendication de fiche et le Premium établissements (§8) — personne ne revendique une fiche qui n'existe pas.
- **Complexité estimée** : Élevée (pipeline d'import, qualité des données, conformité licences — vérification des CGU des sources imposée par le cadrage).
- **Statut** : Acceptée — livrée le 2026-12-23 (DEC-061 — import OSM admin avec attribution ODbL, propositions communautaires, itinéraire, autour de moi)

### IDEA-028 — RGPD et sécurité des comptes

- **Date** : 2026-12-23
- **Description** : Conformité et confiance avant l'ouverture publique : export « toutes mes données » (JSON/ZIP), suppression de compte en libre-service avec anonymisation des contenus publics (avis, demandes), double authentification (2FA TOTP) au moins pour les comptes admin/pro, liste des sessions actives avec déconnexion à distance, alerte e-mail en cas de connexion inhabituelle, et registre des traitements documenté.
- **Module concerné** : Authentification, Profil, Admin (transverse).
- **Intérêt pour les utilisateurs** : contrôle de leurs données, comptes mieux protégés.
- **Potentiel commercial** : obligation légale européenne (RGPD) dès l'ouverture ; argument de confiance pour les établissements.
- **Complexité estimée** : Moyenne à Élevée.
- **Statut** : Acceptée — livrée le 2026-12-23 (DEC-057 — export RGPD, suppression de compte, 2FA TOTP, sessions révocables, alertes de connexion)

### IDEA-029 — Annuaire public des DJs avec pages personnalisables

- **Date** : 2026-12-23 (proposée par le propriétaire : « un dictionnaire de DJ avec leur page, les comptes payants débloquent plus de personnalisation »)
- **Description** : Un annuaire public (/djs) des profils DJ rendus publics : recherche par nom, pays et style, cartes visuelles, classement au mérite (XP d'activité, jamais au paiement). Les abonnements payants DJ Plus/DJ Pro débloquent la personnalisation de la page publique : accroche, couleur d'accent, bannière ; badge PRO pour DJ Pro. Contrôlé côté serveur, personnalisation affichée tant que le plan est actif.
- **Module concerné** : DJ Community / Booking / Monétisation.
- **Intérêt pour les utilisateurs** : visibilité pour les DJs, découverte pour les établissements et le public.
- **Potentiel commercial** : bénéfice concret et visible des abonnements payants (personnalisation) ; SEO (pages profils indexables).
- **Complexité estimée** : Moyenne.
- **Statut** : Acceptée — livrée le 2026-12-23 (DEC-056)

### IDEA-030 — Réseau social DJ : amis, partages privés, sondages

- **Date** : 2026-12-23 (proposée par le propriétaire : « un genre de réseau social pour DJ où ils peuvent s'ajouter en amis, partager des choses en privé, créer des sondages »)
- **Description** : Espace Communauté (/community) : demandes d'ami, fil de publications (visibilité « amis uniquement » = partage privé, ou publique), sondages avec votes, likes. Cadrage freemium du propriétaire : profil gratuit possible, mais DISCUTER (messagerie entre amis), CRÉER DES SONDAGES et publier plus de 2 publications/semaine nécessitent un compte payant (contrôlé côté serveur).
- **Module concerné** : DJ Community (CLAUDE.md §4.9).
- **Intérêt pour les utilisateurs** : lien entre DJs, entraide, émulation.
- **Potentiel commercial** : moteur de rétention + raison concrète de passer aux offres payantes.
- **Complexité estimée** : Élevée.
- **Statut** : Acceptée — livrée le 2026-12-23 (DEC-065)

### IDEA-031 — Lecteur de mix intégré (SoundCloud / Mixcloud / YouTube)

- **Date** : 2026-12-23 (demande du propriétaire : les mix du concours doivent se jouer SUR l'interface)
- **Description** : Composant lecteur intégré convertissant un lien public SoundCloud/Mixcloud/YouTube en widget officiel joué sur place (chargé au clic), avec repli sur le lien externe. Utilisé sur les participations au concours et les démos des profils DJ.
- **Module concerné** : Concours, Profils DJ (réutilisable partout).
- **Intérêt pour les utilisateurs** : écouter et voter sans quitter DeckLab.
- **Potentiel commercial** : temps passé sur la plateforme.
- **Complexité estimée** : Faible.
- **Statut** : Acceptée — livrée le 2026-12-23 (DEC-064)

### IDEA-032 — SOS DJ : remplacement de dernière minute géolocalisé

- **Date** : 2026-12-23 (proposée par Claude)
- **Description** : Un établissement lâché par son DJ publie une « alerte SOS » (date = ce soir, cachet, style) ; les DJs disponibles à proximité (géolocalisation + profil compatible) sont notifiés instantanément (SSE déjà en place, push Web à terme) et répondent en un clic — premier accepté, mise en relation immédiate. Compteur public « X soirées sauvées ».
- **Intérêt** : LE scénario de panique des gérants ; adrénaline et cachets immédiats pour les DJs.
- **Potentiel commercial** : argument d'inscription massue côté établissements ; option facturable à l'alerte ou incluse Premium.
- **Complexité estimée** : Moyenne (briques matching/notifications/géo déjà en place).
- **Statut** : Acceptée — livrée le 2026-12-23 (validation « fait les IDEA-032 a 039 », voir DEC-074)

### IDEA-033 — Fiche de soirée co-signée (preuve sociale des deux côtés)

- **Date** : 2026-12-23 (proposée par Claude)
- **Description** : Après une prestation bookée via DeckLab, DJ et établissement co-valident une « fiche de soirée » : tracklist (outil existant), photos, affluence, moments forts. Elle alimente automatiquement l'EPK du DJ ET la fiche publique du lieu — un portfolio vérifié qui se construit tout seul à chaque date.
- **Intérêt** : le CV du DJ se remplit de dates RÉELLES ; le lieu montre sa programmation passée.
- **Potentiel commercial** : plus on joue via DeckLab, plus son profil vaut — rétention structurelle des deux côtés.
- **Complexité estimée** : Moyenne.
- **Statut** : Acceptée — livrée le 2026-12-23 (validation « fait les IDEA-032 a 039 », voir DEC-074)

### IDEA-034 — Compatibilité matériel automatique (rider intelligent)

- **Date** : 2026-12-23 (proposée par Claude)
- **Description** : Le DJ structure son setup (platines, format, besoins), l'établissement structure sa cabine (déjà partiellement : djGear/soundSystem) → sur chaque offre et chaque fiche, un score de compatibilité « ✅ Plug & play / ⚠️ Adaptateur requis / ❌ Incompatible » avec le détail. Fini les mauvaises surprises le soir J.
- **Intérêt** : LE stress technique n°1 des DJs ; moins de pannes pour les lieux.
- **Potentiel commercial** : différenciateur unique, personne ne le fait.
- **Complexité estimée** : Moyenne (taxonomie matériel à construire, base DJ Equipment §4.7 en synergie).
- **Statut** : Acceptée — livrée le 2026-12-23 (validation « fait les IDEA-032 a 039 », voir DEC-074)

### IDEA-035 — Widgets embarquables (viralité sortante)

- **Date** : 2026-12-23 (proposée par Claude)
- **Description** : Chaque établissement peut intégrer sur SON site un widget DeckLab (agenda de ses soirées/offres, bouton « Postuler ») ; chaque DJ peut intégrer son mini-EPK « Book me » sur ses réseaux/site. Chaque widget porte la marque DeckLab → acquisition organique.
- **Intérêt** : les deux côtés gagnent un outil gratuit pour leur propre site.
- **Potentiel commercial** : canal d'acquisition auto-entretenu.
- **Complexité estimée** : Moyenne (iframe publique + SEO déjà en place côté serveur).
- **Statut** : Acceptée — livrée le 2026-12-23 (validation « fait les IDEA-032 a 039 », voir DEC-074)

### IDEA-036 — Classements locaux : « DJ du mois » par ville

- **Date** : 2026-12-23 (proposée par Claude)
- **Description** : Classements mensuels PAR VILLE basés sur l'activité réelle (XP, prestations via DeckLab, avis reçus, concours) : « DJ du mois à Nouméa », badge sur le profil, encart sur la carte de la ville et dans la newsletter. Jamais influencé par le paiement (conformité DEC-056).
- **Intérêt** : reconnaissance locale concrète ; les établissements repèrent les talents actifs de LEUR ville.
- **Potentiel commercial** : boucle de rétention + contenu newsletter automatique.
- **Complexité estimée** : Faible à Moyenne.
- **Statut** : Acceptée — livrée le 2026-12-23 (validation « fait les IDEA-032 a 039 », voir DEC-074)

### IDEA-037 — Open decks & scènes découvertes

- **Date** : 2026-12-23 (proposée par Claude)
- **Description** : Les établissements publient des créneaux « open decks » (scène ouverte, non rémunérée, clairement signalée) ; les débutants réservent un slot en un clic, l'établissement remplit ses soirées creuses et repère des talents. Passerelle naturelle : un slot réussi → avis → premières offres payées.
- **Intérêt** : porte d'entrée des débutants (cible Academy) ; programmation à coût nul pour les lieux.
- **Potentiel commercial** : acquisition massive des deux côtés du marché.
- **Complexité estimée** : Faible (variante des offres existantes).
- **Statut** : Acceptée — livrée le 2026-12-23 (validation « fait les IDEA-032 a 039 », voir DEC-074)

### IDEA-038 — DeckLab Radio : le flux de la communauté

- **Date** : 2026-12-23 (proposée par Claude)
- **Description** : Une page « Radio » qui enchaîne les mixes publics de la communauté (participations aux concours, démos des profils) via les lecteurs intégrés existants, avec file d'attente, vote « 🔥 », et mise en avant du vainqueur du mois. Zéro hébergement audio : tout passe par les plateformes d'origine.
- **Intérêt** : écoute passive = découverte des DJs ; exposition gratuite pour les artistes.
- **Potentiel commercial** : temps passé sur la plateforme, vitrine des talents pour les établissements.
- **Complexité estimée** : Faible à Moyenne (lecteur DEC-064 réutilisé).
- **Statut** : Acceptée — livrée le 2026-12-23 (validation « fait les IDEA-032 a 039 », voir DEC-074)

### IDEA-039 — Guide des établissements (attirer les gérants)

- **Date** : 2026-12-23 (proposée par Claude)
- **Description** : Un espace de contenus dédiés aux GÉRANTS : « bien accueillir un DJ », « dimensionner sa sono », « cadre légal d'une soirée », « combien payer un DJ » — avec appels à l'action vers la création de compte pro. Le miroir de l'Academy, côté établissements.
- **Intérêt** : les gérants trouvent DeckLab en cherchant des réponses concrètes.
- **Potentiel commercial** : SEO + acquisition du côté payeur du marché.
- **Complexité estimée** : Faible (blog/cours existants, catégorie dédiée).
- **Statut** : Acceptée — livrée le 2026-12-23 (validation « fait les IDEA-032 a 039 », voir DEC-074)

### IDEA-040 — Recherche globale (Ctrl+K)

- **Date** : 2026-12-23 (proposée par Claude)
- **Description** : Une barre de recherche unique (icône header + raccourci Ctrl+K) qui cherche dans TOUT : cours, leçons, outils, DJs, établissements, offres, articles — résultats groupés par type, navigation clavier. Endpoint serveur unique agrégeant les index texte existants.
- **Intérêt** : l'app a maintenant 15+ modules — on s'y perd sans recherche.
- **Potentiel commercial** : rétention (on trouve, donc on reste).
- **Complexité estimée** : Moyenne.
- **Statut** : Acceptée — livrée le 2026-12-23 (validation « fait tout ca », voir DEC-070 et CHANGELOG)

### IDEA-041 — Onboarding gamifié (checklist de démarrage)

- **Date** : 2026-12-23 (proposée par Claude)
- **Description** : Après l'inscription, une checklist visible sur le profil et la communauté : compléter son profil (+XP), suivre sa première leçon (+XP), ajouter un premier ami, tester un outil, publier une première fois… Progression affichée, badge « Bien arrivé » à 100 %. Exploite la gamification existante (DEC-048).
- **Intérêt** : les nouveaux inscrits découvrent les modules au lieu de repartir ; actives les boucles existantes.
- **Potentiel commercial** : activation = la métrique qui précède la conversion.
- **Complexité estimée** : Faible à Moyenne.
- **Statut** : Acceptée — livrée le 2026-12-23 (validation « fait tout ca », voir DEC-070 et CHANGELOG)

### IDEA-042 — Agenda du DJ : calendrier des prestations + dispos + export iCal

- **Date** : 2026-12-23 (proposée par Claude)
- **Description** : Vue calendrier des candidatures acceptées et soirées (données booking existantes), saisie des indisponibilités, affichage « disponible le samedi X » sur le profil public, export iCal (abonnement calendrier Google/Apple). Côté pro : calendrier des offres de ses établissements.
- **Intérêt** : l'outil d'organisation qui manque entre la candidature et la soirée.
- **Potentiel commercial** : usage hebdomadaire ; les dispos publiques fluidifient le booking.
- **Complexité estimée** : Moyenne (iCal = format texte simple, sans dépendance).
- **Statut** : Acceptée — livrée le 2026-12-23 (validation « fait tout ca », voir DEC-070 et CHANGELOG)

### IDEA-043 — Crews : collectifs de DJs

- **Date** : 2026-12-23 (proposée par Claude)
- **Description** : Des groupes dans la communauté : un crew a sa page publique (membres, mixes, bio), un fil interne, et peut candidater À PLUSIEURS à une offre (soirée à 2-3 DJs). Création de crew réservée aux comptes payants, adhésion libre.
- **Intérêt** : les DJs fonctionnent énormément en collectifs ; aucune plateforme ne gère la candidature de groupe.
- **Potentiel commercial** : effet réseau (un crew recrute ses membres sur la plateforme) + avantage payant.
- **Complexité estimée** : Élevée.
- **Statut** : Acceptée — livrée le 2026-12-23 (validation « fait tout ca », voir DEC-070 et CHANGELOG)

### IDEA-044 — DeckLab Wrapped : la rétrospective annuelle du DJ

- **Date** : 2026-12-23 (proposée par Claude)
- **Description** : Chaque décembre, une rétrospective personnelle générée à partir des données réelles : XP gagnés, cours terminés, soirées jouées, demandes reçues en Live Requests, position aux concours — en cartes visuelles partageables (images générées côté client, charte Néon Club).
- **Intérêt** : moment de fierté annuel, fortement partagé sur les réseaux.
- **Potentiel commercial** : viralité saisonnière gratuite (modèle Spotify Wrapped).
- **Complexité estimée** : Moyenne.
- **Statut** : Acceptée — livrée le 2026-12-23 (validation « fait tout ca », voir DEC-070 et CHANGELOG)

### IDEA-045 — Marketplace matériel d'occasion entre membres

- **Date** : 2026-12-23 (proposée par Claude — concrétise « Marketplace à terme », CLAUDE.md §4.9/9)
- **Description** : Petites annonces de matériel DJ d'occasion entre membres : annonce avec photos/prix/état/localisation, contact via la messagerie existante, modération et signalements existants. DeckLab ne gère PAS le paiement (mise en relation simple) dans un premier temps. Publication d'annonces réservée aux comptes payants ou limitée en gratuit.
- **Intérêt** : le matériel est LE sujet d'achat récurrent des DJs ; trafic récurrent type leboncoin spécialisé.
- **Potentiel commercial** : avantage payant + future commission si paiement intégré un jour.
- **Complexité estimée** : Moyenne.
- **Statut** : Acceptée — livrée le 2026-12-23 (validation « fait tout ca », voir DEC-070 et CHANGELOG)

### IDEA-046 — Pack « polish » des modules existants (v1)

- **Date** : 2026-12-23 (proposée par Claude — axes d'amélioration de l'existant)
- **Description** : Lot d'améliorations des modules déjà livrés :
  1. **Messagerie** : le bouton « Discuter » d'un ami ouvre directement la conversation avec lui (aujourd'hui il mène à la liste) ; indicateur « lu » ; brouillon conservé.
  2. **2FA** : codes de secours à usage unique (sans eux, téléphone perdu = compte bloqué) — manque de sécurité réel.
  3. **DJ Tools** : outils favoris + derniers utilisés en tête de hub ; presets sauvegardés par compte (BPM, cachet…).
  4. **Academy** : bouton global « Continuer où j'en étais » sur le catalogue ; notes personnelles par leçon.
  5. **Booking** : recherches d'offres sauvegardées avec alerte ; export de la candidature en PDF imprimable.
  6. **Admin** : exports CSV (utilisateurs, abonnés, paiements) ; mini-graphiques d'évolution (inscriptions/revenus par semaine, SVG maison).
  7. **Profil** : jauge de complétion du profil avec liens directs vers les champs manquants.
  8. **Technique** : code-splitting React.lazy des écrans (60+ écrans chargés d'un bloc aujourd'hui — premier chargement alourdi) ; messages d'erreur backend bilingues (clés traduites côté client).
- **Intérêt** : transforme des modules « livrés » en modules « finis ».
- **Complexité estimée** : Faible à Moyenne par item, découpable.
- **Statut** : Acceptée — livrée le 2026-12-23 (validation « fait tout ca », voir DEC-070 et CHANGELOG)

### IDEA-047 — Tableau comparatif des offres sur /pricing

- **Date** : 2026-12-23 (proposée par Claude)
- **Description** : Sous les cartes de /pricing, un tableau « qui a quoi » : lignes = fonctionnalités (Academy, Set Builder, Mashup Finder, quotas IA, annonces market, crews…), colonnes = offres, coches ✓/✗ générées depuis la configuration des plans. C'est LE format qui convertit les hésitants entre deux offres.
- **Intérêt** : lisibilité de l'offre, moins de support « c'est quoi la différence ? ».
- **Complexité estimée** : Faible.
- **Statut** : Acceptée — livrée le 2026-12-23 (validation « fait tout IDEA-047 a 054 », voir DEC-073)

### IDEA-048 — Parrainage : un mois offert par filleul abonné

- **Date** : 2026-12-23 (proposée par Claude)
- **Description** : Chaque compte a un code/lien de parrainage. Quand un filleul s'abonne (après son essai), le parrain gagne +1 mois sur son abonnement et le filleul une remise sur son premier mois (montants configurables en admin). Suivi dans le profil, anti-abus (e-mail vérifié, un seul parrain par compte, registre durable comme l'essai).
- **Intérêt** : croissance organique peu coûteuse — les DJs se connaissent tous entre eux.
- **Complexité estimée** : Moyenne.
- **Statut** : Acceptée — livrée le 2026-12-23 (validation « fait tout IDEA-047 a 054 », voir DEC-073)

### IDEA-049 — Changement d'offre en cours d'abonnement (upgrade au prorata)

- **Date** : 2026-12-23 (proposée par Claude)
- **Description** : Aujourd'hui, passer de DJ Plus à DJ Pro en cours de mois fait payer plein tarif. Proposer l'upgrade au prorata : le temps restant de l'ancienne offre est converti en remise sur la nouvelle (calcul serveur, ligne dédiée sur la facture). Downgrade appliqué à l'échéance.
- **Intérêt** : lève un frein réel à la montée en gamme.
- **Complexité estimée** : Moyenne.
- **Statut** : Acceptée — livrée le 2026-12-23 (validation « fait tout IDEA-047 a 054 », voir DEC-073)

### IDEA-050 — Relance automatique des paniers d'abonnement abandonnés

- **Date** : 2026-12-23 (proposée par Claude)
- **Description** : Un paiement « pending » créé puis jamais encaissé (lien MobuPay abandonné) déclenche après 24 h un e-mail unique « votre offre vous attend » avec un lien pour reprendre le paiement (+ code promo optionnel configurable). Anti-spam : un seul e-mail par paiement, désinscription respectée.
- **Intérêt** : récupération de revenus à coût nul — classique e-commerce très rentable.
- **Complexité estimée** : Faible.
- **Statut** : Acceptée — livrée le 2026-12-23 (validation « fait tout IDEA-047 a 054 », voir DEC-073)

### IDEA-051 — PWA : DeckLab installable + outils hors ligne

- **Date** : 2026-12-23 (proposée par Claude)
- **Description** : Manifeste + service worker (CRA le supporte sans dépendance) : DeckLab installable sur mobile/desktop, et les DJ Tools purement locaux (Tap BPM, Camelot, calculateurs, métronome) utilisables SANS connexion — exactement la situation d'une cabine de club sans réseau.
- **Intérêt** : « l'appli DJ dans la poche », différenciant fort en cabine.
- **Complexité estimée** : Moyenne.
- **Statut** : Refusée (sans objet) — déjà livrée par DEC-041 : manifest, icônes et service worker existaient (outils hors ligne inclus). Constat du 2026-12-23.

### IDEA-052 — Messages d'erreur backend bilingues (reliquat IDEA-046)

- **Date** : 2026-12-23 (descopé de DEC-070, reproposé)
- **Description** : ~300 messages d'erreur backend sont en français en dur. Passer à des clés d'erreur (code + paramètres) traduites côté client FR/EN — l'app est internationale, un utilisateur EN voit aujourd'hui des erreurs en français.
- **Intérêt** : cohérence i18n de bout en bout (section 12 du cadrage).
- **Complexité estimée** : Moyenne à Élevée (volume, mécanique simple).
- **Statut** : Acceptée — livrée le 2026-12-23 (validation « fait tout IDEA-047 a 054 », voir DEC-073)

### IDEA-053 — Pages villes SEO pour DJ Map (référencement programmatique)

- **Date** : 2026-12-23 (proposée par Claude)
- **Description** : Pages publiques générées par ville (« DJ à Nouméa », « Clubs à Paris qui engagent des DJs ») : liste des établissements réels de la base, lien vers la carte centrée, offres actives, DJs publics de la zone. Rendu serveur (le SEO serveur existe déjà — DEC-062) + sitemap.
- **Intérêt** : acquisition gratuite sur les recherches locales, là où sont les clients.
- **Complexité estimée** : Moyenne.
- **Statut** : Acceptée — livrée le 2026-12-23 (validation « fait tout IDEA-047 a 054 », voir DEC-073)

### IDEA-054 — Reçus et factures PDF téléchargeables

- **Date** : 2026-12-23 (proposée par Claude)
- **Description** : La facture existe en HTML (numérotée) ; ajouter un vrai téléchargement PDF (impression serveur ou mise en page print CSS dédiée + bouton « Télécharger en PDF ») et l'envoi automatique du reçu par e-mail à chaque encaissement (gabarit Néon Club existant).
- **Intérêt** : attendu par les pros (comptabilité) — crédibilise la facturation.
- **Complexité estimée** : Faible à Moyenne selon l'option.
- **Statut** : Acceptée — livrée le 2026-12-23 (validation « fait tout IDEA-047 a 054 », voir DEC-073)

### IDEA-055 — Tips sur les demandes Live Requests (pourboire pour passer un son)

- **Date** : 2026-12-23 (proposée par le propriétaire)
- **Description** : Sur l'écran public de demandes par QR code (Live Requests), la personne qui demande un morceau peut joindre un pourboire du montant de son choix pour appuyer sa demande. **Mode activable ou non par le DJ à la création de la soirée** (précision du propriétaire). Les demandes avec tip pourraient remonter en tête de file avec un badge visible côté cabine.
- **Module concerné** : Live Requests (DEC-055) + paiements.
- **Intérêt pour les utilisateurs** : revenu direct pour le DJ en soirée ; le public obtient un vrai levier pour son morceau.
- **Potentiel commercial** : très fort (commission possible sur les tips) — mais c'est de l'ENCAISSEMENT D'ARGENT DU PUBLIC, points à trancher avant tout développement :
  1. Qui encaisse ? Le compte MobuPay de la plateforme (puis reversement au DJ = DeckLab tient des fonds de tiers, statut à vérifier juridiquement) ou un compte du DJ ?
  2. Le payeur est anonyme (pas de compte) : lien de paiement MobuPay par demande, à confirmer côté prestataire.
  3. Remboursement si le son n'est pas joué ? (recommandation : tip = soutien non remboursable, affiché clairement).
  4. Commission DeckLab et seuils (montant min/max).
- **Complexité estimée** : Élevée (flux d'argent, juridique, UX anonyme).
- **Statut** : Refusée le 2026-12-23 par le propriétaire — « juridiquement ça va être compliqué » (encaissement de fonds du public pour des tiers). Aucun développement. Pourra être réétudiée plus tard avec un cadre juridique adapté (ex. prestataire de paiement pour compte de tiers).

### IDEA-056 — « Promo Studio » : copilote IA marketing & communication (outreach labels/médias + plan de com réseaux + suivi followers)

- **Date** : 2026-12-30 (proposée par le propriétaire — cadrage rédigé, AUCUN code)
- **Accès** : réservé aux comptes **admin/superadmin** et au plan DJ le plus cher (**DJ Pro**). Les établissements ne sont pas concernés (outil orienté DJ-producteur).
- **Description** — deux volets :
  1. **Outreach IA (médias & labels)** : annuaire de cibles géré par l'admin (labels, médias, blogs, radios, curateurs de playlists — avec styles, pays, type, contact PRO public) ; l'IA génère pour chaque cible un pitch e-mail personnalisé (FR/EN), un communiqué de presse et une relance, nourris du profil DeckLab du DJ (bio, styles, EPK existant, stats) ; mini-CRM de campagne (à contacter → envoyé → répondu → refusé → signé). **L'outil PRÉPARE, l'utilisateur ENVOIE depuis sa propre boîte** (anti-spam, délivrabilité, RGPD) — pas d'envoi massif automatique par DeckLab.
  2. **Plan de com réseaux + suivi** : génération IA d'un calendrier éditorial multi-réseaux (Instagram, TikTok, YouTube, SoundCloud, X…) adapté à une sortie (single/EP/mix) ; suivi des followers enregistré en BASE (historique → courbes de progression par réseau) ; **prédictions** par tendance (régression simple 8-12 semaines, projection 4-8 semaines avec incertitude affichée) + commentaire IA sur la trajectoire et objectifs (cible + date).
- **Collecte des followers** : phase 1 = saisie manuelle assistée (rappel hebdomadaire par notification, formulaire 30 s) + API YouTube Data (clé serveur simple) ; Instagram/TikTok via APIs officielles en phase ultérieure (OAuth + validation Meta/TikTok lourdes). **Jamais de scraping** (CLAUDE.md §5.2 : sources autorisées uniquement).
- **Architecture prévue (stack imposée)** : modèles PromoTarget, PromoCampaign, PromoPlan, SocialAccount, SocialSnapshot ; routes /api/promo (garde dj_pro/admin) ; promoController + promoAiService (CLAUDE_KEY existante, skill claude-api à charger au développement) ; coûts via le système de crédits (actions « pitch » et « plan » configurables en Setting) ; frontend /promo à onglets (Outreach · Plan de com · Followers) + gestion de l'annuaire dans l'admin ; courbes en SVG maison (comme Sparkline) ; FR/EN, mobile-first.
- **Phasage proposé** : A (MVP) annuaire cibles + génération pitch/communiqué + mini-CRM + saisie followers + courbes ; B plan de com calendrier + prédictions + rappels hebdo + objectifs ; C APIs réseaux (YouTube puis Meta/TikTok) et envoi assisté.
- **Points à trancher avant développement** : nom du module (« Promo Studio » proposé) ; périmètre d'accès confirmé (dj_pro + admin seulement) ; préparation seule vs envoi par DeckLab (préparation seule recommandée) ; constitution de l'annuaire de cibles (contacts pro PUBLICS uniquement, droit de retrait) ; coûts en crédits par génération ; conformité RGPD de l'annuaire (base légale intérêt légitime B2B, mentions).
- **Intérêt pour les utilisateurs** : le passage « je produis » → « je suis entendu » est LE mur des DJ-producteurs ; personne n'outille ce moment.
- **Potentiel commercial** : très fort — argument n°1 de l'abonnement DJ Pro, synergie directe avec EPK, bio IA et stats existants.
- **Complexité estimée** : Élevée (3 phases) — mais la phase A réutilise massivement l'existant (IA serveur, crédits, EPK, notifications).
- **Arbitrages du propriétaire (2026-12-30)** : ① préparation seule — l'utilisateur envoie depuis sa boîte, **PLUS option « SMTP personnel »** (ajout propriétaire) : le DJ peut enregistrer son propre e-mail d'envoi + serveur SMTP pour envoyer ses pitchs en un clic DEPUIS Promo Studio tout en partant de SA boîte (identité et réputation d'envoi = les siennes) — mot de passe SMTP CHIFFRÉ au repos (jamais renvoyé au client), bouton « tester la connexion », plafond d'envois/jour anti-abus, journalisation ; ② followers phase 1 = saisie assistée + API YouTube ; ③ accès DJ Pro + admin uniquement (teaser verrouillé pour les autres plans) ; ④ nom retenu : **Promo Studio**.
- **Statut** : Acceptée le 2026-12-30 (DEC-081) — développement NON lancé (« sans coder » : cadrage seul), phase A prête à démarrer sur ordre du propriétaire.

### IDEA-057 — Mini-CRM / compta DJ (« genre Dolibarr mais spécial DJ, simple »)

- **Date** : 2026-12-30 (proposée par le propriétaire — cadrage rédigé, AUCUN code)
- **Problème visé** : la gestion administrative du DJ indépendant — devis, factures, encaissements, registre des recettes pour le comptable — aujourd'hui éclatée entre Excel, Dolibarr (surdimensionné) et des papiers. L'objectif n'est PAS de refaire Dolibarr : c'est un outil MINIMAL, orienté métier DJ, qui facilite la compta.
- **Briques DeckLab déjà en place à réutiliser** :
  - Devis PDF avec numérotation personnelle (DEC-087, user.quoteCounter, moteur pdfQuote) ;
  - Moteur PDF maison (factures DeckLab, pdfInvoice/assemblePdf) ;
  - Dates jouées : candidatures acceptées + fiches co-signées (budget de l'offre connu) ;
  - Calculateur de cachet HT/taxe/TTC ; agenda /calendar ; mini-CRM Promo (pattern kanban + journal).
- **Périmètre v1 proposé (volontairement étroit)** :
  1. **Clients** : carnet de clients du DJ (nom, type établissement/particulier/agence, e-mail, téléphone, adresse, n° d'identification RIDET/SIRET, notes) — PRIVÉ au DJ (comme l'annuaire Promo), lien optionnel vers une fiche DJ Map.
  2. **Devis stockés et suivis** : les devis (aujourd'hui téléchargés puis oubliés) sont enregistrés en base avec statuts — brouillon → envoyé → accepté → refusé/expiré ; renvoi du PDF à tout moment ; pré-remplissage depuis une offre booking acceptée ou depuis le calculateur de cachet.
  3. **Factures** : conversion devis → facture en 1 clic (ou facture directe) ; numérotation personnelle SÉQUENTIELLE SANS TROU (exigence légale) FACT-AAAA-0001 ; mêmes mentions (légal libre, taxe %), PDF même moteur ; statuts émise → payée (date + mode : virement, espèces, chèque) → en retard.
  4. **Encaissements & relances** : marquer payé ; vue « impayés » avec ancienneté ; rappel notification à J+X (configurable) — PAS d'envoi d'e-mail de relance automatique au client en v1.
  5. **Registre des recettes** : vue annuelle par mois (HT, taxe, TTC, nombre de factures), compatible micro-entrepreneur ; **export CSV « pour mon comptable »** ; total annuel vs seuils configurables (alerte d'approche de seuil, SANS conseil fiscal).
- **V2 (hors périmètre v1)** : dépenses simples (matériel, déplacements, abonnements) pour un résultat simple ; relances e-mail automatiques ; multi-devises consolidées ; pièces jointes (contrats signés).
- **Garde-fous juridiques** : DeckLab GÉNÈRE des documents POUR LE COMPTE du DJ (il en reste l'émetteur responsable) ; aucun conseil fiscal (textes neutres, seuils saisis par l'utilisateur) ; pas de certification logiciel de caisse (pas d'encaissement B2C en espèces géré par DeckLab) ; données privées au DJ (+ admin support), export complet RGPD.
- **Architecture prévue (stack imposée)** : modèles DjClient, DjDocument (kind devis|facture, lignes, statuts, PDF régénérable — on stocke les DONNÉES, pas le fichier) ; /api/office (protect) ; officeController + réutilisation pdfQuote/pdfInvoice ; frontend /office à onglets (Clients · Devis · Factures · Recettes) ; FR/EN, mobile-first.
- **Points à trancher avant développement** : ① nom du module (« DJ Office » ? « Compta » ? « Gestion » ?) ; ② plan d'accès (DJ Plus ? DJ Pro ? — recommandation : DJ Plus, c'est un argument d'abonnement de masse, Promo Studio restant l'exclusivité Pro) ; ③ factures en v1 ou devis seuls d'abord ; ④ migration des devis DEC-087 : le compteur existant continue ; ⑤ seuils/alertes par pays (saisie libre recommandée).
- **Intérêt pour les utilisateurs** : énorme pour les indépendants — l'administratif est la 2e douleur du DJ après « trouver des dates », et aucune suite DJ ne le couvre.
- **Potentiel commercial** : fort — argument de rétention de l'abonnement (les données comptables créent un ancrage durable).
- **Complexité estimée** : Moyenne — la génération PDF, la numérotation, les clients privés et les ponts booking existent déjà ; le cœur du travail est le modèle DjDocument et l'écran à onglets.
- **Statut** : À étudier
