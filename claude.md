# DECKLAB — PLATEFORME SAAS INTERNATIONALE POUR DJs

## 1. Présentation du projet

Nous allons développer une plateforme SaaS internationale destinée aux DJs débutants, confirmés et professionnels, ainsi qu'aux établissements et organisateurs d'événements qui engagent des DJs.

Le nom provisoire du projet est DeckLab.

L'objectif est de créer un véritable écosystème réunissant :

- Apprentissage et formation DJ.
- Outils professionnels.
- Gestion intelligente des bibliothèques musicales.
- Découverte de musique et de samples.
- Préparation de sets.
- Intelligence artificielle.
- Cartographie mondiale des établissements.
- Recherche de prestations DJ.
- Retours d'expérience professionnels.
- Communauté internationale.
- Mise en relation entre DJs et établissements.

Le modèle économique reposera sur une offre gratuite, des abonnements payants pour les DJs et des services de visibilité payants pour les établissements.

## 2. Stack technique imposée

### Frontend

- React avec Create React App (CRA).
- JavaScript.
- JSX.
- SCSS.
- React Router.
- Redux Toolkit.
- RTK Query.
- Mapbox GL JS pour les fonctionnalités cartographiques.
- Architecture modulaire.
- Composants réutilisables.
- Responsive desktop, tablette et mobile.

Ne pas utiliser Next.js, Vite ou TypeScript sans mon autorisation.

### Backend

- Node.js.
- Express.
- MongoDB.
- Mongoose.
- API REST.
- Authentification sécurisée.
- Gestion des rôles et permissions.
- Index géospatiaux MongoDB pour les recherches géographiques.

### Traitements futurs

- Python.
- FFmpeg.
- Bibliothèques d'analyse audio.
- Intelligence artificielle.
- Applications desktop.
- Exécutables téléchargeables Windows et ultérieurement macOS.

Python et les outils de traitement audio ne seront pas utilisés dans les premières phases.

## 3. Initialisation du projet

Je vais personnellement :

- Créer la structure initiale du projet.
- Initialiser Create React App.
- Initialiser le backend Node.js.
- Installer manuellement les dépendances.
- Configurer la connexion MongoDB.
- Préparer les variables d'environnement.

Tu ne dois pas initialiser le projet ni installer automatiquement de dépendances.

Lorsqu'une dépendance est nécessaire, indique son nom, son utilité et sa commande d'installation. Je procéderai moi-même à son installation.

Analyse systématiquement la structure existante avant toute modification.

## 4. Modules fonctionnels à long terme

### 4.1 — DJ Academy

- Formations pour tous les niveaux.
- Tutoriels écrits et vidéo.
- Apprentissage du scratch.
- Techniques d'enchaînement.
- Mix harmonique.
- Utilisation des effets.
- Stems.
- Finger Drumming.
- Live Remix.
- Routines de performance.
- Programmes d'entraînement personnalisés.
- Suivi de progression.
- Challenges et exercices.

### 4.2 — DJ Tools

- Tap BPM.
- Calculateur BPM.
- Calculateur de pitch.
- Roue Camelot interactive.
- Calculateur de durée des mesures.
- Calculateur de Beat FX.
- Métronome.
- Générateur de routines.
- Convertisseur audio.
- Découpage de samples.
- Normalisation audio.
- Séparation de Stems.
- Génération de playlists.

### 4.3 — Music Library Manager

Application desktop téléchargeable permettant :

- Analyse des bibliothèques musicales locales.
- Détection de doublons.
- Analyse BPM.
- Analyse harmonique.
- Analyse énergétique.
- Gestion des métadonnées.
- Détection des fichiers corrompus ou suspects.
- Organisation automatique des dossiers.
- Renommage des fichiers.
- Sauvegarde.
- Création de playlists.
- Export vers des formats compatibles avec les logiciels DJ.
- Surveillance des dossiers de téléchargement.

Le traitement devra privilégier l'exécution locale.

### 4.4 — AI Set Builder

- Création intelligente de sets.
- Sélection de morceaux compatibles.
- Progression énergétique.
- Suggestions d'enchaînements.
- Préparation des transitions.
- Suggestions d'effets.
- Création de routines personnalisées.

### 4.5 — Mashup Finder

- Recherche d'acapellas compatibles.
- Recherche d'instrumentaux.
- Compatibilité harmonique et rythmique.
- Suggestions de mashups.
- Construction de montées vocales.
- Suggestions de drops.

### 4.6 — Music Discovery

- Annuaire des téléchargements gratuits.
- Packs de remixes.
- Mashups.
- Bootlegs.
- Acapellas.
- Scratch Tools.
- Sample Packs.
- Risers et impacts.
- Record Pools.
- Promotions.
- Suivi des artistes et producteurs favoris.
- Notifications lors de nouvelles publications.

Privilégier les liens vers les téléchargements officiellement proposés par les artistes et les producteurs.

### 4.7 — DJ Equipment

Base de données consacrée aux :

- Contrôleurs DJ.
- Platines.
- Tables de mixage.
- Enceintes.
- Logiciels DJ.
- Ordinateurs.
- Accessoires.

Chaque équipement pourra disposer de guides, tutoriels, documentation officielle, comparatifs, conseils et procédures de dépannage.

### 4.8 — Mix Analyzer

- Importation de mixes enregistrés.
- Analyse des variations de BPM.
- Analyse énergétique.
- Analyse fréquentielle.
- Détection de saturation.
- Analyse des niveaux sonores.
- Rapport d'amélioration personnalisé.

### 4.9 — DJ Community

- Profils publics.
- Réseau professionnel.
- Suivi d'autres DJs.
- Partage de routines.
- Challenges.
- Commentaires.
- Favoris.
- Notifications.
- Messagerie.
- Marketplace à terme.

### 4.10 — Blog

- Actualités.
- Guides.
- Tests matériels.
- Tutoriels.
- Techniques de mix.
- Découverte musicale.
- Sélection de packs gratuits.
- Actualités des logiciels DJ.
- Conseils professionnels.

## 5. NOUVEAU MODULE MAJEUR — DJ MAP

Créer une cartographie interactive internationale des établissements susceptibles d'engager des DJs.

L'expérience de recherche devra reprendre les principes ergonomiques des grandes plateformes cartographiques, avec une interface et une identité visuelle propres à DeckLab.

### 5.1 — Types d'établissements

- Discothèques.
- Clubs.
- Bars.
- Beach clubs.
- Restaurants.
- Rooftops.
- Hôtels.
- Resorts.
- Festivals.
- Salles de concert.
- Organisateurs événementiels.
- Agences de booking.
- Casinos.
- Lieux privés événementiels.

### 5.2 — Cartographie Mapbox

La carte devra permettre :

- Recherche par pays, ville ou adresse.
- Géolocalisation avec consentement de l'utilisateur.
- Recherche dans la zone affichée sur la carte.
- Regroupement des marqueurs par clustering.
- Filtres avancés.
- Affichage des établissements à proximité.
- Affichage d'une liste synchronisée avec la carte.
- Consultation d'une fiche établissement.
- Favoris.
- Mise en évidence des établissements recherchant actuellement des DJs.
- Affichage des établissements sponsorisés clairement identifiés.

Prévoir une architecture géospatiale MongoDB performante.

Les établissements pourront être ajoutés par les administrateurs, les professionnels et les membres de la communauté.

Les sources de données devront être autorisées. Aucun scraping de bases propriétaires ne devra être effectué sans vérification des conditions d'utilisation.

### 5.3 — Fiche établissement

Chaque lieu pourra posséder les informations suivantes :

- Nom.
- Type d'établissement.
- Description.
- Adresse.
- Pays et ville.
- Coordonnées géographiques.
- Photographies.
- Site internet.
- Réseaux sociaux.
- Coordonnées professionnelles.
- Horaires.
- Capacité d'accueil.
- Styles musicaux recherchés.
- Fréquence des prestations DJ.
- Conditions de rémunération lorsqu'elles sont communiquées.
- Matériel DJ disponible.
- Système de sonorisation.
- Conditions techniques.
- Contact du responsable de programmation.
- Informations sur les recrutements en cours.
- Statut de vérification.
- Avis et retours d'expérience des DJs.

### 5.4 — Filtres pour les DJs

Un DJ devra pouvoir rechercher les établissements selon :

- Localisation.
- Distance.
- Style musical.
- Type d'établissement.
- Matériel disponible.
- Recherche active de DJs.
- Niveau d'expérience recherché.
- Fourchette de rémunération annoncée.
- Qualité de l'accueil professionnel.
- Retours d'expérience.
- Établissements vérifiés.

### 5.5 — Avis professionnels des DJs

Les DJs ayant réellement effectué une prestation dans un établissement pourront partager leur expérience.

Les critères d'évaluation pourront comprendre :

- Qualité de l'accueil.
- Respect des engagements.
- Qualité du matériel.
- Qualité de la sonorisation.
- Organisation.
- Sécurité.
- Communication.
- Conditions de travail.
- Respect du contrat.
- Respect du cachet convenu.
- Respect des délais de paiement.
- Expérience générale.

### 5.6 — Suivi de l'expérience de paiement

Permettre aux DJs de renseigner leur expérience concernant leur rémunération :

- Paiement effectué comme convenu.
- Paiement effectué avec retard.
- Paiement partiel à la date de l'avis.
- Paiement restant dû à la date de l'avis.
- Litige en cours.
- Information non renseignée.

Prévoir également :

- Date de la prestation.
- Délai de paiement initialement convenu.
- Date de paiement effective.
- Possibilité de mettre à jour son témoignage.
- Possibilité de fournir des justificatifs confidentiels à la modération.
- Distinction entre avis vérifiés et non vérifiés.

L'objectif n'est pas de créer une liste noire, mais de permettre aux DJs de partager des expériences professionnelles factuelles et de valoriser les établissements fiables.

Les justificatifs, contrats, coordonnées bancaires et autres données confidentielles ne devront jamais être publics.

### 5.7 — Protection contre les abus

Ce module devra être conçu avec une attention particulière à la modération.

Prévoir :

- Signalement des avis.
- Modération administrative.
- Droit de réponse des établissements.
- Processus de contestation.
- Historique des modifications.
- Détection des avis suspects.
- Protection contre les faux comptes.
- Prévention du harcèlement.
- Vérification facultative de la prestation.
- Distinction entre faits rapportés et opinions.
- Transparence sur le nombre et l'ancienneté des avis.

Aucun établissement ne pourra payer pour supprimer un avis négatif légitime ou modifier sa note.

La conformité juridique de ce module devra être étudiée avant son ouverture au public.

## 6. DJ BOOKING — Mise en relation professionnelle

Créer progressivement un espace permettant aux établissements de rechercher et d'engager des DJs.

### Profils professionnels DJ

- Nom d'artiste.
- Photographie.
- Biographie.
- Pays et zone d'activité.
- Styles musicaux.
- Expérience.
- Matériel maîtrisé.
- Disponibilités.
- Tarif indicatif.
- Liens vers les réseaux sociaux.
- Mixes de démonstration.
- Vidéos.
- Références professionnelles.
- Portfolio.
- Avis des établissements.
- Disponibilité pour les déplacements internationaux.

### Offres de prestations

Les établissements pourront publier :

- Date de l'événement.
- Lieu.
- Style musical.
- Durée de la prestation.
- Niveau recherché.
- Budget.
- Matériel fourni.
- Conditions de transport.
- Conditions d'hébergement.
- Informations complémentaires.

### Fonctionnalités

- Recherche d'offres.
- Candidatures.
- Consultation des profils.
- Messagerie professionnelle.
- Gestion des propositions.
- Calendrier des prestations.
- Statut des candidatures.
- Historique des collaborations.
- Notifications.
- Modèles de contrat ou devis à terme.

Un système de paiement sécurisé des prestations pourra être étudié dans une phase ultérieure, indépendamment du système d'abonnement.

## 7. ESPACE PROFESSIONNEL POUR LES ÉTABLISSEMENTS

Les établissements devront pouvoir créer un compte professionnel et revendiquer une fiche existante.

Prévoir un processus de vérification avant de leur donner le contrôle de la fiche.

### Dashboard établissement

- Gestion de la fiche.
- Modification des coordonnées.
- Ajout de photographies.
- Gestion du matériel disponible.
- Publication d'offres DJ.
- Réception des candidatures.
- Gestion des échanges.
- Consultation des statistiques.
- Réponse aux avis.
- Historique des collaborations.
- Gestion de l'abonnement.
- Gestion des campagnes de visibilité.

Un utilisateur professionnel pourra éventuellement administrer plusieurs établissements.

## 8. MONÉTISATION DES ÉTABLISSEMENTS

Prévoir plusieurs solutions commerciales.

### Établissement gratuit

- Présence sur la carte.
- Fiche publique.
- Informations essentielles.
- Réponse aux avis.
- Nombre limité d'offres de prestations.

### Établissement Premium

- Fiche enrichie.
- Galerie de photographies.
- Statistiques avancées.
- Nombre supérieur d'offres.
- Gestion des candidatures.
- Mise en avant identifiable.
- Fonctionnalités de recrutement avancées.

### Campagnes sponsorisées

Permettre aux établissements d'acheter des campagnes de visibilité :

- Mise en avant sur la carte.
- Mise en avant dans les résultats de recherche.
- Publication sponsorisée dans les actualités.
- Promotion d'une offre de prestation.
- Campagnes limitées à une zone géographique.
- Campagnes limitées à une période.
- Ciblage selon les styles musicaux lorsque cela est pertinent.

Prévoir des statistiques :

- Impressions.
- Consultations de la fiche.
- Clics.
- Demandes de contact.
- Candidatures générées.

Toutes les mises en avant payantes devront être clairement identifiées comme sponsorisées.

Le paiement ne devra jamais modifier la note de confiance, les avis ou le statut de vérification d'un établissement.

## 9. MODÈLE ÉCONOMIQUE GLOBAL

Prévoir plusieurs catégories de revenus.

### Abonnements DJ

Free :

- Blog.
- Outils essentiels.
- Cartographie.
- Annuaire de téléchargements.
- Fonctionnalités communautaires de base.

DJ Plus :

- Formations complètes.
- Routines personnalisées.
- Library Manager.
- Outils avancés.
- Coach IA.

DJ Pro :

- AI Set Builder avancé.
- Mashup Finder.
- Analyse des mixes.
- Fonctionnalités professionnelles supplémentaires.
- Quotas IA supérieurs.

### Abonnements professionnels

- Établissements Premium.
- Outils de recrutement.
- Mise en avant.
- Statistiques.
- Gestion de plusieurs établissements.

### Autres revenus envisageables

- Campagnes sponsorisées.
- Affiliation matériel DJ.
- Affiliation banques de samples.
- Vente de formations.
- Vente de packs originaux.
- Marketplace.
- Services de booking.
- Partenariats événementiels.

Les tarifs ne sont pas encore définis.

Les offres, fonctionnalités et quotas devront être configurables depuis l'administration.

## 10. IDENTITÉ VISUELLE

Créer une interface premium, professionnelle et internationale.

Direction artistique :

- Univers musical électronique.
- Mode sombre.
- Violet et noir.
- Gris anthracite.
- Accents lumineux maîtrisés.
- Waveforms.
- Photographies de qualité.
- Typographie moderne.
- Animations discrètes.
- Cartographie immersive.
- Interface originale.

Éviter les interfaces génériques, trop chargées ou ressemblant exactement à des logiciels propriétaires existants.

## 11. ORDRE DE DÉVELOPPEMENT IMPÉRATIF

Ne développe jamais toutes les fonctionnalités simultanément.

### PHASE 1 — Homepage publique

Première priorité :

- Architecture frontend.
- Header.
- Navigation.
- Footer.
- Charte graphique.
- Composants UI réutilisables.
- Routing.
- Responsive.
- Page d'accueil.

La homepage devra présenter progressivement :

1. Hero et proposition de valeur.
2. DJ Academy.
3. DJ Tools.
4. Music Library Manager.
5. Music Discovery.
6. AI Set Builder.
7. DJ Map.
8. DJ Booking.
9. Services pour les établissements.
10. Formules d'abonnement envisagées.
11. Appels à l'inscription.
12. Footer.

Les fonctionnalités futures devront être clairement identifiées comme à venir.

Ne pas afficher de faux avis, faux abonnés, fausses statistiques ou établissements fictifs présentés comme réels.

Ne pas développer immédiatement la cartographie fonctionnelle ou le système d'authentification.

### PHASE 2 — Authentification

Après validation de la homepage :

- Inscription.
- Connexion.
- Déconnexion.
- Vérification de l'adresse e-mail.
- Mot de passe oublié.
- Réinitialisation.
- Routes protégées.
- Profil utilisateur.
- Préférences.
- Gestion sécurisée des sessions.
- Rôles et permissions.

Prévoir les types de comptes suivants :

- Utilisateur DJ.
- Compte professionnel.
- Modérateur.
- Administrateur.
- Super administrateur.

Un utilisateur pourra éventuellement disposer de plusieurs profils ou activités.

Les permissions administratives ne devront jamais pouvoir être choisies librement lors d'une inscription publique.

### PHASE 3 — Administration

Développer un back-office modulaire permettant progressivement de gérer :

- Dashboard.
- Utilisateurs.
- Établissements.
- Revendications de fiches.
- Vérifications.
- Avis.
- Signalements.
- Modération.
- Offres de prestations.
- Articles.
- Catégories.
- Formations.
- Packs.
- Artistes.
- Matériel DJ.
- Outils.
- Abonnements.
- Fonctionnalités par offre.
- Campagnes sponsorisées.
- Paramètres généraux.
- Journaux d'administration.

### PHASE 4 — Premiers modules métier

À définir ensemble après validation des trois premières phases.

Les fonctionnalités avancées de cartographie, paiement, booking, intelligence artificielle et traitement audio seront développées progressivement.

## 12. INTERNATIONALISATION

Prévoir dès le départ :

- Français.
- Anglais.
- Ajout ultérieur d'autres langues.
- Formats de dates localisés.
- Fuseaux horaires.
- Devises multiples.
- Gestion des pays et régions.
- Recherche géographique internationale.

## 13. SÉCURITÉ ET QUALITÉ

Respecter systématiquement :

- Architecture maintenable.
- Séparation frontend/backend.
- Validation côté serveur.
- Contrôles d'accès côté backend.
- Gestion des permissions.
- Sécurisation des mots de passe.
- Gestion sécurisée des sessions.
- Limitation des requêtes abusives.
- Gestion centralisée des erreurs.
- Protection des données personnelles.
- Variables d'environnement.
- Aucun secret dans le code.
- Journalisation pertinente.
- Sauvegardes.
- Protection contre les suppressions accidentelles.

Ne jamais modifier massivement une base MongoDB ou supprimer une fonctionnalité existante sans mon autorisation.

## 14. MÉTHODE DE COLLABORATION

Nous travaillerons par étapes validées.

Avant chaque phase :

1. Analyser l'existant.
2. Présenter le plan d'intervention.
3. Lister les fichiers concernés.
4. Identifier les dépendances nécessaires.
5. Identifier les décisions à valider.
6. Attendre ma confirmation.

Après chaque phase :

- Résumer les modifications.
- Lister les fichiers créés et modifiés.
- Indiquer les tests.
- Signaler les problèmes.
- Présenter la prochaine étape.

Maintenir une documentation évolutive dans :

- CLAUDE.md : architecture et règles du projet.
- ROADMAP.md : suivi des phases et fonctionnalités.
- IDEAS.md : idées proposées mais non validées.

Ne jamais réaliser de commit ou push Git sans mon autorisation.

## 15. PREMIÈRE INSTRUCTION

Pour le moment :

- Ne génère aucun code.
- Ne crée aucun fichier.
- N'installe aucune dépendance.
- Ne développe aucune fonctionnalité.
- Prends connaissance du cadrage complet.

Je vais personnellement initialiser le frontend, le backend et la connexion MongoDB.

Une fois cette préparation terminée, nous commencerons exclusivement par le cadrage graphique et le développement de la homepage.

Ne passe jamais à la phase suivante sans ma validation explicite.

## 16. DOCUMENTATION DU PROJET

Cinq fichiers Markdown à la racine du projet constituent la mémoire officielle du projet. Ils doivent être consultés avant chaque nouvelle intervention et mis à jour après chaque étape de développement.

### 16.1 — Rôle de chaque fichier

| Fichier | Rôle |
|---|---|
| CLAUDE.md | Vision globale, architecture, règles du projet et méthode de collaboration. Document de cadrage de référence. |
| ROADMAP.md | Suivi des phases et des fonctionnalités : priorités, statuts, dépendances entre phases. |
| IDEAS.md | Réservoir d'idées non validées. Aucune idée ne rejoint la ROADMAP sans validation explicite du propriétaire du projet. |
| CHANGELOG.md | Historique chronologique des interventions : ajouts, modifications, corrections, fichiers concernés, tests, problèmes restants. |
| DECISIONS.md | Registre des décisions techniques, fonctionnelles, graphiques et commerciales validées, avec contexte, justification et alternatives. |

### 16.2 — Règles de mise à jour

- Consulter ces cinq fichiers avant chaque nouvelle intervention.
- Les mettre à jour après chaque étape de développement.
- Ne perdre aucune fonctionnalité validée.
- Distinguer strictement : les idées (IDEAS.md), les décisions validées (DECISIONS.md) et les réalisations effectives (CHANGELOG.md).
- N'inventer aucun avancement : seuls les travaux réellement effectués et vérifiés sont marqués « Terminé » dans la ROADMAP ou consignés dans le CHANGELOG.
- Signaler toute incohérence détectée entre les documents.
- Ne développer aucune idée supplémentaire sans validation explicite.
- Une idée acceptée dans IDEAS.md n'est intégrée à la ROADMAP qu'après validation explicite ; elle y est alors tracée (identifiant repris) et une décision correspondante peut être ajoutée dans DECISIONS.md.
- Statuts ROADMAP autorisés : À faire, En cours, À valider, Terminé, Reporté.
- Statuts IDEAS autorisés : À étudier, Acceptée, Refusée, Reportée.
- CLAUDE.md ne doit jamais être réduit : aucune fonctionnalité ni instruction existante ne doit en être supprimée sans autorisation explicite.

## 17. STRUCTURE TECHNIQUE CIBLE

Structure monorepo cible, inspirée du projet de référence `outil_en_ligne_qc - dev` (même organisation backend/frontend), adaptée à DeckLab. Cette structure sera initialisée personnellement par le propriétaire du projet (voir section 3) ; elle est documentée ici comme référence.

```
DECKLAB/
├── package.json              # Racine : scripts (server, client, dev via concurrently), dépendances backend
├── .env                      # Variables d'environnement (jamais commité)
├── exemple.env               # Modèle de variables d'environnement
├── .gitignore
├── CLAUDE.md / ROADMAP.md / IDEAS.md / CHANGELOG.md / DECISIONS.md
├── docs/                     # Documentation complémentaire
├── uploads/                  # Fichiers uploadés (photos établissements, etc.)
├── backend/
│   ├── server.js             # Point d'entrée Express
│   ├── loadEnv.js            # Chargement des variables d'environnement
│   ├── config/               # Configuration (db.js, rôles, modules…)
│   ├── models/               # Schémas Mongoose (suffixe Model.js)
│   ├── controllers/          # Logique des routes (suffixe Controller.js)
│   ├── routes/               # Définition des routes REST (suffixe Routes.js)
│   ├── middleware/           # Auth, contrôle d'accès, rate limiting, erreurs
│   ├── services/             # Logique métier réutilisable (suffixe Service.js)
│   ├── utils/                # Fonctions utilitaires (tokens, emails…)
│   ├── socket/               # Événements temps réel (messagerie, notifications) — phases ultérieures
│   ├── scripts/              # Scripts d'exploitation ponctuels
│   ├── migrations/           # Migrations de données contrôlées
│   ├── data/                 # Données de seed (rôles, permissions…)
│   └── seeder.js             # Import/destruction des données de seed
└── frontend/
    ├── package.json          # CRA, proxy vers le backend
    ├── public/
    └── src/
        ├── index.js
        ├── App.js
        ├── store.js          # Configuration Redux Toolkit
        ├── index.scss        # Styles globaux (SCSS, charte DeckLab)
        ├── constants.js
        ├── setupProxy.js
        ├── assets/           # Images, polices, waveforms
        ├── components/       # Composants réutilisables (common/, layout/, par module…)
        ├── screens/          # Pages/écrans par domaine (public, DJ, pro, admin)
        ├── slices/           # RTK Query API slices (apiSlice.js + un slice par domaine)
        ├── hooks/            # Hooks personnalisés
        ├── contexte/         # Contextes React (UI locale : sidebar, etc.)
        ├── config/           # Configuration frontend (menus, modules…)
        └── utils/            # Fonctions utilitaires frontend
```

Conventions reprises du projet de référence :

- Monorepo : backend à la racine du dossier `backend/`, frontend CRA dans `frontend/`, scripts `npm run dev` lançant les deux via concurrently.
- Nommage par suffixe : `XxxModel.js`, `XxxController.js`, `XxxRoutes.js`, `XxxService.js`, `xxxApiSlice.js`.
- Un slice RTK Query par domaine fonctionnel, dérivé d'un `apiSlice.js` central.
- Proxy CRA vers le backend en développement.
- `uploads/` à la racine pour les fichiers reçus.

Adaptations propres à DeckLab (différences avec le projet de référence) :

- SCSS au lieu de CSS simple (section 2).
- Mapbox GL JS et index géospatiaux MongoDB pour DJ Map.
- Internationalisation français/anglais prévue dès le départ (section 12).
- Les dépendances exactes seront validées et installées par le propriétaire du projet au moment de l'initialisation.