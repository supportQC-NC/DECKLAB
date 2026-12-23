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
