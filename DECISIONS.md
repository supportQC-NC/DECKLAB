# DECKLAB — DECISIONS

Registre des décisions techniques, fonctionnelles, graphiques et commerciales validées.

## Règles

- Une décision n'entre ici qu'après validation explicite du propriétaire du projet.
- Les simples propositions ou pistes de réflexion restent dans IDEAS.md ou dans les échanges ; elles ne sont jamais présentées comme des décisions définitives.
- Statuts autorisés : **Validée** · **Remplacée** (par une décision ultérieure, référencée) · **Annulée**.
- Identifiants : `DEC-001`, `DEC-002`, etc. (séquentiels, jamais réutilisés).

## Modèle de fiche

```markdown
### DEC-XXX — Titre court

- **Date** : AAAA-MM-JJ
- **Contexte** : …
- **Décision retenue** : …
- **Justification** : …
- **Alternatives envisagées** : …
- **Conséquences éventuelles** : …
- **Statut** : Validée
```

---

## Décisions validées

Les décisions DEC-001 à DEC-010 sont issues du cadrage initial CLAUDE.md (validé par le propriétaire du projet). DEC-011 et DEC-012 sont issues de l'instruction du 2026-12-22 sur la documentation et la structure de référence. La date retenue est celle de leur consignation dans ce registre.

### DEC-001 — Stack frontend imposée

- **Date** : 2026-12-22
- **Contexte** : Choix de la base technique du frontend (CLAUDE.md §2).
- **Décision retenue** : React avec Create React App, JavaScript, JSX, SCSS, React Router, Redux Toolkit, RTK Query, Mapbox GL JS pour la cartographie. Architecture modulaire, composants réutilisables, responsive desktop/tablette/mobile.
- **Justification** : Stack imposée par le propriétaire du projet.
- **Alternatives envisagées** : Next.js, Vite, TypeScript — explicitement exclus sans autorisation du propriétaire du projet.
- **Conséquences éventuelles** : Toute proposition d'utiliser Next.js, Vite ou TypeScript nécessite une autorisation explicite préalable.
- **Statut** : Validée

### DEC-002 — Stack backend imposée

- **Date** : 2026-12-22
- **Contexte** : Choix de la base technique du backend (CLAUDE.md §2).
- **Décision retenue** : Node.js, Express, MongoDB, Mongoose, API REST, authentification sécurisée, gestion des rôles et permissions, index géospatiaux MongoDB pour les recherches géographiques.
- **Justification** : Stack imposée par le propriétaire du projet ; les index géospatiaux MongoDB répondent au besoin DJ Map.
- **Alternatives envisagées** : Non documentées dans le cadrage.
- **Conséquences éventuelles** : L'architecture géospatiale doit être pensée dès la modélisation des établissements.
- **Statut** : Validée

### DEC-003 — Traitements audio et IA différés

- **Date** : 2026-12-22
- **Contexte** : Les modules Music Library Manager, Mix Analyzer, séparation de stems, etc. nécessitent Python, FFmpeg et des bibliothèques d'analyse audio (CLAUDE.md §2).
- **Décision retenue** : Python et les outils de traitement audio ne seront pas utilisés dans les premières phases. Les applications desktop (Windows puis macOS) viendront ultérieurement.
- **Justification** : Priorisation : homepage, authentification et administration d'abord.
- **Alternatives envisagées** : Développement parallèle — écarté par l'ordre de développement impératif (§11).
- **Conséquences éventuelles** : Les fonctionnalités dépendantes sont en priorité P4 dans la ROADMAP.
- **Statut** : Validée

### DEC-004 — Initialisation du projet par le propriétaire

- **Date** : 2026-12-22
- **Contexte** : Mise en place de la structure initiale (CLAUDE.md §3).
- **Décision retenue** : Le propriétaire du projet crée personnellement la structure, initialise CRA et le backend, installe les dépendances, configure MongoDB et les variables d'environnement. Claude n'initialise rien et n'installe aucune dépendance automatiquement ; il indique nom, utilité et commande d'installation des dépendances nécessaires.
- **Justification** : Contrôle du propriétaire sur la base technique.
- **Alternatives envisagées** : Initialisation automatisée par Claude — explicitement exclue.
- **Conséquences éventuelles** : Analyse systématique de la structure existante avant toute modification.
- **Statut** : Validée

### DEC-005 — Ordre de développement impératif

- **Date** : 2026-12-22
- **Contexte** : Séquencement du développement (CLAUDE.md §11).
- **Décision retenue** : PHASE 1 Homepage publique → PHASE 2 Authentification → PHASE 3 Administration → PHASE 4+ modules métier (définis ensemble). Jamais de développement simultané de toutes les fonctionnalités. Aucun passage à la phase suivante sans validation explicite.
- **Justification** : Maîtrise de l'avancement et validation par étapes.
- **Alternatives envisagées** : Développement simultané — explicitement exclu.
- **Conséquences éventuelles** : La ROADMAP est structurée selon cet ordre ; les dépendances entre phases y sont documentées.
- **Statut** : Validée

### DEC-006 — Honnêteté du contenu public

- **Date** : 2026-12-22
- **Contexte** : Contenu de la homepage et des fiches (CLAUDE.md §11, §5).
- **Décision retenue** : Aucun faux avis, faux abonnés, fausses statistiques ni établissements fictifs présentés comme réels. Les fonctionnalités futures sont clairement identifiées comme à venir. Sources de données autorisées uniquement ; aucun scraping de bases propriétaires sans vérification des conditions d'utilisation.
- **Justification** : Crédibilité de la plateforme et conformité juridique.
- **Alternatives envisagées** : Contenu de démonstration fictif — exclu s'il est présenté comme réel.
- **Conséquences éventuelles** : Prévoir des contenus réels ou clairement marqués comme exemples.
- **Statut** : Validée

### DEC-007 — Intégrité du système d'avis et de la monétisation

- **Date** : 2026-12-22
- **Contexte** : Articulation entre avis professionnels et revenus établissements (CLAUDE.md §5.7, §8).
- **Décision retenue** : Aucun établissement ne peut payer pour supprimer un avis négatif légitime ou modifier sa note. Le paiement ne modifie jamais la note de confiance, les avis ou le statut de vérification. Toute mise en avant payante est clairement identifiée comme sponsorisée. Les justificatifs, contrats, coordonnées bancaires et données confidentielles ne sont jamais publics. L'objectif du suivi de paiement n'est pas une liste noire mais le partage d'expériences factuelles.
- **Justification** : Confiance des DJs, intégrité de la plateforme, protection des données.
- **Alternatives envisagées** : Modèles « pay-to-clean » — explicitement exclus.
- **Conséquences éventuelles** : La conformité juridique du module avis/paiement doit être étudiée avant son ouverture au public.
- **Statut** : Validée

### DEC-008 — Direction artistique

- **Date** : 2026-12-22
- **Contexte** : Identité visuelle de la plateforme (CLAUDE.md §10).
- **Décision retenue** : Interface premium, professionnelle et internationale. Univers musical électronique, mode sombre, violet et noir, gris anthracite, accents lumineux maîtrisés, waveforms, photographies de qualité, typographie moderne, animations discrètes, cartographie immersive, interface originale.
- **Justification** : Positionnement premium et identité propre.
- **Alternatives envisagées** : Interfaces génériques, trop chargées ou copiant des logiciels propriétaires existants — explicitement exclues.
- **Conséquences éventuelles** : Le cadrage graphique précis (charte détaillée) reste à valider en début de PHASE 1.
- **Statut** : Validée

### DEC-009 — Internationalisation dès le départ

- **Date** : 2026-12-22
- **Contexte** : Plateforme internationale (CLAUDE.md §12).
- **Décision retenue** : Prévoir dès le départ le français et l'anglais, avec ajout ultérieur d'autres langues, formats de dates localisés, fuseaux horaires, devises multiples, gestion des pays et régions, recherche géographique internationale.
- **Justification** : Cible internationale du produit ; coût bien moindre si prévu dès l'architecture.
- **Alternatives envisagées** : i18n ajoutée a posteriori — écartée.
- **Conséquences éventuelles** : Les composants et contenus de la PHASE 1 doivent être conçus pour la traduction.
- **Statut** : Validée

### DEC-010 — Méthode de collaboration et exigences sécurité/qualité

- **Date** : 2026-12-22
- **Contexte** : Organisation du travail et socle qualité (CLAUDE.md §13, §14).
- **Décision retenue** : Travail par étapes validées (analyse de l'existant, plan, fichiers concernés, dépendances, décisions à valider, attente de confirmation ; puis résumé, fichiers, tests, problèmes, étape suivante). Respect systématique des exigences de sécurité et qualité du §13 (validation serveur, contrôles d'accès backend, mots de passe sécurisés, rate limiting, aucun secret dans le code, etc.). Jamais de commit/push Git sans autorisation. Jamais de modification massive MongoDB ni de suppression de fonctionnalité sans autorisation.
- **Justification** : Contrôle du propriétaire, sécurité et maintenabilité.
- **Alternatives envisagées** : Non applicables (règles de gouvernance).
- **Conséquences éventuelles** : Chaque intervention suit ce protocole et alimente CHANGELOG.md.
- **Statut** : Validée

### DEC-011 — Mémoire documentaire en cinq fichiers

- **Date** : 2026-12-22
- **Contexte** : Structuration de la documentation du projet (instruction du propriétaire du 2026-12-22, prolongeant CLAUDE.md §14).
- **Décision retenue** : Cinq fichiers Markdown à la racine constituent la mémoire officielle du projet : CLAUDE.md (cadrage et règles), ROADMAP.md (phases, priorités, statuts, dépendances), IDEAS.md (idées non validées), CHANGELOG.md (historique des interventions), DECISIONS.md (décisions validées). Consultation avant chaque intervention, mise à jour après chaque étape, aucune perte de fonctionnalité validée, aucun avancement inventé, signalement des incohérences, aucune idée développée sans validation.
- **Justification** : Traçabilité et continuité du projet entre les sessions de travail.
- **Alternatives envisagées** : Documentation réduite à CLAUDE.md/ROADMAP.md/IDEAS.md (version initiale du §14) — étendue à cinq fichiers.
- **Conséquences éventuelles** : Section 16 ajoutée à CLAUDE.md ; chaque intervention se conclut par la mise à jour de ces fichiers.
- **Statut** : Validée

### DEC-012 — Structure monorepo inspirée du projet de référence

- **Date** : 2026-12-22
- **Contexte** : Le propriétaire du projet demande de reprendre la même organisation backend/frontend que son projet `outil_en_ligne_qc - dev` (instruction du 2026-12-22).
- **Décision retenue** : Monorepo avec `backend/` (server.js, config, models, controllers, routes, middleware, services, utils, socket, scripts, migrations, data, seeder) et `frontend/` CRA (src avec components, screens, slices RTK Query, hooks, contexte, config, utils, store.js), `uploads/` et `docs/` à la racine, scripts npm `dev` lançant les deux via concurrently, proxy CRA vers le backend, conventions de nommage par suffixe (Model/Controller/Routes/Service/ApiSlice). Structure documentée dans CLAUDE.md §17 ; initialisation effective par le propriétaire (DEC-004).
- **Justification** : Réutiliser une organisation éprouvée et familière au propriétaire du projet.
- **Alternatives envisagées** : Autres architectures (feature-folders, dépôts séparés frontend/backend) — non retenues.
- **Conséquences éventuelles** : Adaptations DeckLab : SCSS, Mapbox GL JS, index géospatiaux, i18n FR/EN dès le départ.
- **Statut** : Validée

### DEC-013 — Charte graphique : direction « Néon Club »

- **Date** : 2026-12-22
- **Contexte** : Cadrage graphique de la PHASE 1. Trois directions artistiques présentées (Néon Club, Studio Premium, Fréquence Brute) dans le respect de CLAUDE.md §10.
- **Décision retenue** : Direction **A · Néon Club** — violet électrique (#8B2FF5 / #A24BFF), accent magenta (#E879F9), fonds noirs violacés (#06040B / #0D0917), halos néon maîtrisés, typographies Audiowide (titres), Manrope (texte), IBM Plex Mono (données), waveform en barres néon comme motif signature. Contraintes impératives ajoutées par le propriétaire : contraste texte/fond renforcé (secondaires ≥ #CAC2E0 sur fonds sombres), conception mobile-first (media queries min-width), pleine largeur sur grand écran (conteneur fluide jusqu'à 1560 px minimum).
- **Justification** : Choix du propriétaire parmi trois propositions ; identité nightlife très différenciante, cohérente avec l'univers électronique du produit.
- **Alternatives envisagées** : B · Studio Premium (luxe feutré, Syne/Sora) et C · Fréquence Brute (anthracite, aplat, Krona One) — non retenues. Première proposition (Unbounded/Outfit) retravaillée à la demande du propriétaire.
- **Conséquences éventuelles** : Tokens à décliner dans `frontend/src/styles/_variables.scss` ; vigilance sur la lisibilité des halos lors des longues sessions de lecture ; vérification de contraste systématique.
- **Statut** : Validée

### DEC-014 — Internationalisation : react-i18next, français par défaut

- **Date** : 2026-12-22
- **Contexte** : CLAUDE.md §12 impose FR/EN dès le départ ; choix de l'outillage et de la langue par défaut pour la PHASE 1.
- **Décision retenue** : Bibliothèque **react-i18next** (+ i18next, i18next-browser-languagedetector), fichiers de traduction JSON `src/locales/fr.json` et `en.json`, **français par défaut** avec sélecteur FR/EN dans le header (préférence mémorisée en localStorage).
- **Justification** : Standard de l'écosystème React, extensible aux langues futures, formats localisés gérables ensuite.
- **Alternatives envisagées** : Solution maison par contexte React (écartée : moins évolutive) ; détection automatique de la langue navigateur (écartée au profit du FR par défaut, choix du propriétaire).
- **Conséquences éventuelles** : Dépendances installées par le propriétaire (DEC-004) ; tout texte d'interface passe par les fichiers de traduction dès la PHASE 1.
- **Statut** : Validée

### DEC-015 — Cadrage de l'authentification (PHASE 2)

- **Date** : 2026-12-22
- **Contexte** : Lancement de la PHASE 2 après validation de la homepage. Trois questions posées au propriétaire.
- **Décision retenue** :
  1. **E-mails via SMTP réel dès maintenant** (vérification d'adresse, mot de passe oublié) — identifiants SMTP renseignés par le propriétaire dans le `.env`.
  2. **Inscription publique DJ + Établissement** : le formulaire propose « Je suis DJ » / « Je représente un établissement » ; rôles attribuables à l'inscription limités à `dj` et `pro` (les rôles modérateur/admin/superadmin ne sont jamais choisissables publiquement — CLAUDE.md §11).
  3. **Vérification e-mail bloquante** : connexion impossible tant que l'adresse n'est pas vérifiée (message dédié + renvoi du lien possible).
  4. Conventions techniques : JWT en cookie httpOnly SameSite (jamais localStorage), mots de passe bcrypt, jetons de vérification/réinitialisation hachés en base avec expiration, rate limiting sur connexion et envois d'e-mails.
- **Justification** : Choix du propriétaire (1-3) ; (4) reprend les exigences CLAUDE.md §13 et les conventions du projet de référence.
- **Alternatives envisagées** : Mode dev Ethereal (écarté), inscription DJ seule (écartée), vérification non bloquante (écartée).
- **Conséquences éventuelles** : L'inscription réelle dépend d'un SMTP fonctionnel ; prévoir un message d'erreur clair si l'envoi échoue. Dépendances à installer par le propriétaire : bcryptjs, jsonwebtoken, nodemailer, express-rate-limit.
- **Statut** : Validée

### DEC-016 — Cadrage de l'administration (PHASE 3, itération 1)

- **Date** : 2026-12-22
- **Contexte** : Lancement de la PHASE 3 après validation de la PHASE 2. Le back-office (21 rubriques) est découpé en itérations.
- **Décision retenue** :
  1. **Itération 1 = socle** : premier superadmin, journaux d'administration dès le premier jour, gestion des utilisateurs (liste, recherche, rôles, désactivation, suppression), dashboard avec statistiques réelles uniquement, squelette des paramètres généraux. Les autres rubriques suivront par itérations validées (blog → établissements → modération → abonnements → reste).
  2. **Premier superadmin par promotion** : le compte existant et vérifié du propriétaire (krysto.contact@gmail.com) est promu via un script ponctuel (`backend/scripts/promoteSuperAdmin.js`) — jamais par l'inscription publique.
  3. **Interface `/admin` dans la même application** : section protégée du frontend existant (AdminRoute par rôle), layout back-office dédié — même approche que le projet de référence.
  4. Règles de rôles : seul un superadmin peut nommer ou rétrograder un admin/superadmin ; un admin ne peut pas modifier un superadmin ; personne ne peut se rétrograder soi-même (anti-verrouillage).
- **Justification** : Choix du propriétaire (périmètre, promotion, interface) ; règles de rôles issues de CLAUDE.md §13 (contrôles d'accès backend).
- **Alternatives envisagées** : Blog dans l'itération 1 (reporté), seed superadmin dédié via .env (écarté), application admin séparée (écartée).
- **Conséquences éventuelles** : Champ `isActive` ajouté au modèle utilisateur (connexion refusée si compte désactivé) ; toute action d'administration passe par le journal.
- **Statut** : Validée

### DEC-017 — Cadrage du blog (PHASE 3, itération 2)

- **Date** : 2026-12-22
- **Contexte** : Deuxième itération du back-office après validation du socle.
- **Décision retenue** :
  1. **Périmètre complet** : gestion des articles et catégories dans l'admin ET pages publiques `/blog` + `/blog/:slug` (un article publié est réellement lisible, accès sans compte — offre Free, CLAUDE.md §9).
  2. **Contenu en Markdown**, rendu sécurisé côté public via react-markdown (pas de HTML brut).
  3. **Images de couverture par upload serveur** : multer vers `uploads/blog/`, images uniquement (jpeg/png/webp, 5 Mo max), servies par Express.
  4. Articles : statut brouillon/publié, slug unique, langue (fr/en), extrait, catégorie, auteur, date de publication, compteur de vues. Catégories bilingues (nom FR/EN + slug). Actions admin journalisées comme le reste.
- **Justification** : Choix du propriétaire (périmètre, Markdown, upload) ; bilinguisme imposé par CLAUDE.md §12.
- **Alternatives envisagées** : Admin seul (écarté), éditeur WYSIWYG (écarté : dépendance lourde, HTML à assainir), URL externes (écarté).
- **Conséquences éventuelles** : Dépendances : multer (backend), react-markdown (frontend). Le lien « Blog » du footer devient réel (badge « à venir » retiré).
- **Statut** : Validée

### DEC-018 — Cadrage des établissements (PHASE 3, itération 3)

- **Date** : 2026-12-22
- **Contexte** : Fondations de DJ Map : modèle géospatial, gestion admin, revendications, et début de l'espace pro.
- **Décision retenue** :
  1. Modèle établissement complet (CLAUDE.md §5.3) avec les **14 types** du cadrage, coordonnées **GeoJSON Point + index 2dsphere**, statut de vérification (non vérifié / en attente / vérifié) et statut de publication.
  2. **Géocodage Mapbox dès maintenant** : l'adresse saisie est convertie en coordonnées via l'API Mapbox Geocoding, côté serveur (MAPBOX_TOKEN du .env, jamais exposé) ; les coordonnées restent ajustables manuellement.
  3. **Création par admins ET comptes pro** : les pros disposent d'un espace « Mes établissements » (création, édition de leurs fiches, photo) ; ils peuvent aussi **revendiquer** une fiche existante (message de justification, approbation admin → contrôle de la fiche). La vérification reste un acte admin.
  4. Les photos d'établissements vont dans `uploads/venues/` (mêmes règles multer que le blog).
- **Justification** : Choix du propriétaire (géocodage immédiat, pros inclus) ; architecture géospatiale imposée par CLAUDE.md §5.2.
- **Alternatives envisagées** : Saisie manuelle des coordonnées (écartée), création admin seule (écartée).
- **Conséquences éventuelles** : La carte publique (itération DJ Map) consommera ce modèle tel quel ; le processus de vérification des revendications (CLAUDE.md §7) est en place dès maintenant.
- **Statut** : Validée

### DEC-019 — Clôture de la PHASE 3 (itération 4 : modération et abonnements)

- **Date** : 2026-12-22
- **Contexte** : Dernière itération du back-office avant les modules métier.
- **Décision retenue** :
  1. **Signalements & modération** : modèle de signalement générique (article, établissement, utilisateur — extensible), déposable par tout utilisateur connecté ; file de modération (traiter / classer sans suite, journalisé). **Le rôle `moderateur` devient actif** : accès aux Signalements et Revendications uniquement, via des routes `/api/moderation` dédiées — jamais aux utilisateurs, paramètres ou abonnements.
  2. **Abonnements configurables** (CLAUDE.md §9) : les 5 offres du cadrage (Free, DJ Plus, DJ Pro, Établissement gratuit, Établissement Premium) en base, avec noms, accroches et fonctionnalités **bilingues modifiables depuis l'admin**, quotas extensibles, activation et mise en avant. Pas de tarif ni de paiement (tarifs non définis).
  3. **Homepage dynamique** : la section « Offres » lit la configuration des offres en base (une seule source de vérité).
  4. **Report assumé des écrans liés aux modules métier** : gestion des avis, offres de prestations, formations, packs, artistes, matériel DJ et outils — chacun arrivera avec son module (PHASE 4), statut « Reporté » tracé dans la ROADMAP. Aucune fonctionnalité supprimée.
- **Justification** : Choix du propriétaire ; évite des écrans admin vides sur des modèles inexistants.
- **Alternatives envisagées** : Construire tous les écrans maintenant (écarté), offres statiques sur la homepage (écarté).
- **Conséquences éventuelles** : La PHASE 3 sera close après validation ; PHASE 4 à cadrer ensemble ensuite.
- **Statut** : Validée

### DEC-020 — PHASE 4, module 1 : DJ Map publique

- **Date** : 2026-12-22
- **Contexte** : Premier module métier de la PHASE 4, choisi ensemble après clôture des trois phases imposées.
- **Décision retenue** :
  1. Carte publique Mapbox GL JS `/map` : style sombre assorti à la charte, clustering, recherche par ville (géocodage public rate-limité), recherche dans la zone affichée, liste synchronisée, filtres (type, style musical, recherche active de DJs, vérifiés).
  2. **Fiche en panneau latéral** sur la carte, URL partageable (`/map?venue=…`) — on ne quitte pas la carte.
  3. **Toutes les fiches publiées** apparaissent, badge « Vérifié » mis en évidence + filtre « vérifiés uniquement ».
  4. Le token public Mapbox (`pk.`) est livré au navigateur par un endpoint dédié — ses URL autorisées devront être restreintes dans le compte Mapbox avant la mise en ligne.
  5. Reportés et tracés : favoris, mise en évidence des établissements sponsorisés (monétisation), avis des DJs (module Avis).
- **Justification** : Choix du propriétaire ; les fondations géospatiales de l'itération 3 sont consommées telles quelles.
- **Alternatives envisagées** : Page fiche dédiée (écartée), carte limitée aux fiches vérifiées (écartée : carte vide au lancement).
- **Conséquences éventuelles** : Dépendance mapbox-gl ; le lien « DJ Map » du header pointe vers la carte réelle.
- **Statut** : Validée

### DEC-021 — PHASE 4, module 2 : DJ Tools (v1)

- **Date** : 2026-12-22
- **Contexte** : Deuxième module métier après DJ Map validée.
- **Décision retenue** : Hub `/tools` + 5 outils 100 % navigateur, sans dépendance ni backend : Tap BPM, roue Camelot interactive (SVG, règles du mix harmonique), calculateur de pitch (% ↔ BPM, demi-tons), calculateur de mesures & Beat FX (durées et divisions en ms), métronome (Web Audio, 4/4 et 3/4, premier temps accentué). Les outils à traitement audio (convertisseur, découpe, normalisation, stems, playlists, générateur de routines) restent badgés « à venir » sur le hub (cadrage : Python/FFmpeg hors premières phases). Lien « Outils » du header → `/tools`.
- **Justification** : Choix du propriétaire ; valeur immédiate sans infrastructure.
- **Alternatives envisagées** : v1 sans métronome (écartée).
- **Conséquences éventuelles** : Aucune dépendance ; la gestion admin des outils (activation par offre) viendra avec la monétisation.
- **Statut** : Validée

### DEC-022 — DJ Tools v2 : tous les outils réalisables en navigateur

- **Date** : 2026-12-22
- **Contexte** : Le propriétaire demande le développement de tous les outils du module.
- **Décision retenue** : 5 outils supplémentaires, 100 % navigateur (Web Audio API, zéro dépendance) :
  1. **Convertisseur audio** : décodage de tout format lisible par le navigateur (MP3, OGG, FLAC, M4A…) → export WAV PCM 16 bits. L'encodage MP3/AAC viendra avec le backend audio.
  2. **Découpe de samples** : waveform sur canvas, sélection début/fin, pré-écoute, export WAV du passage.
  3. **Normalisation** : analyse du pic, cible réglable (-0,1 / -1 / -3 dBFS), export WAV normalisé.
  4. **Générateur de playlists harmoniques** : liste de morceaux (titre, BPM, clé Camelot) → ordonnancement par compatibilité harmonique (mêmes règles que la roue) et proximité de BPM, export CSV.
  5. **Générateur de routines** : banque d'exercices réels bilingues (transitions, EQ, harmonique, scratch), génération selon niveau/durée/focus.
  **La séparation de stems reste « à venir »** : elle requiert des modèles d'IA côté serveur (CLAUDE.md §2 : traitements audio en phases ultérieures) — le hub l'explique honnêtement.
- **Justification** : Demande du propriétaire ; tout ce qui est faisable sans traitement serveur est livré.
- **Alternatives envisagées** : Encodage MP3 via lamejs (reporté : dépendance et qualité moindre), stems via ONNX navigateur (écarté : modèles de centaines de Mo).
- **Conséquences éventuelles** : Les exports sont en WAV ; traitement local dans le navigateur, aucun fichier envoyé au serveur (confidentialité).
- **Statut** : Validée

### DEC-023 — PHASE 4, module 3 : AI Set Builder v1 (premier module IA)

- **Date** : 2026-12-22
- **Contexte** : Le propriétaire a fourni une clé API Claude (`CLAUDE_KEY` dans le .env) et validé le lancement du premier module IA.
- **Décision retenue** :
  1. **AI Set Builder v1** : l'utilisateur connecté fournit ses morceaux (titre ; BPM ; clé Camelot ; énergie optionnelle 1-10), une durée cible et une ambiance — l'IA (modèle `claude-opus-5` via le SDK officiel `@anthropic-ai/sdk`) construit l'ordre du set avec progression d'énergie, conseils de transition morceau par morceau et commentaire global, dans la langue de l'utilisateur.
  2. **Côté serveur uniquement** : la clé ne quitte jamais le backend ; endpoint `/api/ai/set-builder` protégé (connexion requise) et **limité à 10 générations par utilisateur et par jour** (v1 — les quotas par offre viendront avec la monétisation, CLAUDE.md §9).
  3. L'IA n'invente pas de morceaux : elle ordonne uniquement la liste fournie ; sortie JSON parsée et validée côté serveur.
  4. Honnêteté homepage : les modules réellement disponibles (DJ Tools, DJ Map, AI Set Builder, Blog) perdent leur badge « à venir » et gagnent un bouton d'accès ; les autres le gardent.
- **Justification** : Choix du propriétaire ; premier usage concret de la clé fournie.
- **Alternatives envisagées** : Appel HTTP brut (écarté : SDK officiel recommandé), modèle plus petit (écarté : qualité d'abord, décision tarifaire au propriétaire).
- **Conséquences éventuelles** : Coût par génération à la charge de la clé du propriétaire ; dépendance @anthropic-ai/sdk.
- **Statut** : Validée

### DEC-024 — PHASE 4, module 4 : DJ Academy v1

- **Date** : 2026-12-22
- **Contexte** : Le propriétaire demande le module Academy avec un cours complet sur les enchaînements (breaks, drops) et le phrasé musical.
- **Décision retenue** :
  1. **Formations structurées en leçons** : modèle Course (titre, slug, description, niveau débutant/intermédiaire/avancé, langue, couverture, statut brouillon/publié) contenant des leçons ordonnées (titre, durée estimée, contenu Markdown).
  2. **Suivi de progression** (CLAUDE.md §4.1) : les utilisateurs connectés cochent les leçons terminées ; pourcentage affiché sur les cartes et la page du cours. Lecture libre sans compte (offre Free : accès au contenu v1 ; la répartition Free/Plus par cours viendra avec la monétisation).
  3. **Gestion admin « Formations »** (reportée de la PHASE 3, rattachée ici) : CRUD complet avec éditeur de leçons, journalisé.
  4. **Premier contenu : cours complet « Enchaînements & phrasé musical »** — 8 leçons rédigées (phrasé 8/16/32, anatomie d'un morceau, phrase matching, transitions dans les breaks, sur les drops, build-ups, loops/FX, erreurs et exercices).
  5. Pages publiques `/academy` (catalogue filtrable par niveau) et lecteur de leçon avec navigation précédent/suivant.
- **Justification** : Demande du propriétaire ; structure extensible aux formats vidéo et challenges (cadrage §4.1, phases suivantes).
- **Alternatives envisagées** : Cours = simple article long (écarté : pas de progression par leçon).
- **Conséquences éventuelles** : Aucune dépendance nouvelle ; les couvertures réutilisent l'upload existant.
- **Statut** : Validée

### DEC-025 — Academy « école en ligne » (QCM à déblocage) et tarifs de lancement

- **Date** : 2026-12-22
- **Contexte** : Le propriétaire demande (1) des QCM dont la réussite débloque la suite du cours — une vraie école en ligne — et (2) des tarifs cohérents (« invente des tarifs cohérents » : délégation explicite de la proposition).
- **Décision retenue** :
  1. **QCM par leçon** : chaque leçon peut porter un questionnaire (question, 2-6 choix, bonne réponse, explication pédagogique). **Progression verrouillée** : la leçon N+1 n'est accessible qu'après validation de la leçon N — par QCM réussi (**seuil 70 %**) quand il existe, par simple validation sinon. Correction serveur uniquement (les bonnes réponses ne sont jamais envoyées au navigateur avant soumission) ; après soumission, correction détaillée avec explications ; échec = retentative illimitée.
  2. **Visiteurs non connectés** : seule la première leçon est lisible — créer un compte débloque la suite (contenu des leçons verrouillées non servi par l'API).
  3. Le cours « Enchaînements & phrasé musical » reçoit un QCM de 3 questions par leçon (24 questions rédigées).
  4. **Tarifs de lancement** (EUR, mensuels, modifiables dans Administration → Abonnements) : Free **0 €** ; DJ Plus **9,99 €/mois** ; DJ Pro **19,99 €/mois** ; Établissement **0 €** ; Établissement Premium **49 €/mois**. Cohérence marché : sous les record pools (~35 $/mois) et plateformes de cours DJ (~15-30 €/mois) pour le Pro ; Premium établissement aligné sur les outils de visibilité locale. Affichés sur la homepage avec la mention honnête « paiement non encore ouvert — tarifs de lancement ». Devise unique EUR en v1 (multi-devises : cadrage §12, plus tard).
- **Justification** : Demandes du propriétaire ; seuil 70 % standard e-learning ; prix d'appel volontairement accessibles pour le lancement.
- **Alternatives envisagées** : QCM par cours entier (écarté : granularité leçon plus pédagogique), tarifs premium d'emblée (écarté : phase d'acquisition).
- **Conséquences éventuelles** : Les tarifs restent ajustables sans code ; le paiement réel (Stripe…) est un chantier distinct. L'ancienne mention « tarifs non définis » est retirée des documents.
- **Statut** : Validée

### DEC-026 — PHASE 4, module 5 : DJ Booking v1 + profils enrichis

- **Date** : 2026-12-22
- **Contexte** : Le propriétaire lance DJ Booking et demande un profil utilisateur considérablement enrichi.
- **Décision retenue** :
  1. **Profil DJ enrichi** (CLAUDE.md §6) : nom d'artiste, photo (upload), biographie, pays/ville/zone d'activité, styles musicaux, années d'expérience, matériel maîtrisé, disponibilités, tarif indicatif, réseaux sociaux (Instagram, SoundCloud, YouTube, site), mixes de démonstration et vidéos (liens), références, **mobilité internationale**, et un interrupteur **« profil public »** (le profil n'est consultable qu'avec son accord). Édition par onglets dans Mon profil ; page publique `/dj/:id`.
  2. **Offres de prestations** : un pro publie depuis ses établissements (date, horaire, durée, styles, niveau recherché, budget indicatif EUR, matériel fourni, transport, hébergement, description) ; statuts ouverte/fermée.
  3. **Candidatures** : un DJ candidate avec message + tarif proposé (une candidature active par offre) ; l'établissement consulte les profils des candidats et accepte/refuse ; le DJ suit ses candidatures (en attente/acceptée/refusée). Historique conservé.
  4. Page publique `/booking` (recherche d'offres : texte, style, niveau), espace pro « Mes offres », rubrique admin minimale (liste/fermeture/suppression — la gestion reportée de PHASE 3 est livrée).
  5. **Reportés et tracés** : messagerie professionnelle, calendrier visuel, modèles de contrat, paiement des prestations (cadrage : phase ultérieure), avis des établissements sur les DJs.
- **Justification** : Demandes du propriétaire ; le profil enrichi est le prérequis de candidatures crédibles.
- **Conséquences éventuelles** : Nouveau dossier uploads/avatars ; la messagerie fera l'objet d'une itération dédiée (socket.io déjà prévu au cadrage §17).
- **Statut** : Validée

### DEC-027 — Base de démonstration et paiement en ligne MobuPay (sandbox)

- **Date** : 2026-12-22
- **Contexte** : Le propriétaire veut une base peuplée pour tester tous les modules, et le paiement en ligne via MobuPay (prestataire calédonien, agent eZyness/ACPR) en mode sandbox. Documentation : https://app.mobupay.nc/docs.
- **Décision retenue** :
  1. **Seeder de démonstration** (`npm run demo:seed` / `demo:destroy`) : 5 comptes (3 DJ, 2 pro — mot de passe commun de test, e-mails @demo.decklab.nc, profils remplis), 8 établissements, offres de prestations, candidatures, une revendication et un signalement en attente. **Conformité DEC-006** : tout élément de démo porte le préfixe « [DÉMO] » — jamais présenté comme réel — et le script de purge supprime tout d'un coup avant une vraie mise en production.
  2. **Paiement MobuPay sandbox** : abonnements mensuels payés via `POST /payments/links` (clé `sk_test_`), redirection vers le `checkoutUrl` hébergé, **webhook signé** (HMAC-SHA256 V2 sur `{timestamp}.{corps brut}`, tolérance 5 min, comparaison à temps constant) qui active l'abonnement 30 jours (`user.subscription`). Conversion EUR→XPF au taux fixe de parité CFP (1 € = 119,332 XPF, arrondi), montants tracés dans un modèle Payment (référence unique, statuts alignés sur les événements MobuPay). Clés serveur uniquement : `MOBUPAY_SECRET_KEY`, `MOBUPAY_WEBHOOK_SECRET`, `PUBLIC_SERVER_URL` (.env).
  3. Page `/payment/result` (suivi du retour de paiement), bouton « S'abonner » sur les offres payantes pour les connectés (étiqueté sandbox), abonnement visible dans le profil. Passage en production = remplacement de la clé par `sk_live_` (aucun changement de code).
- **Justification** : Demandes du propriétaire ; MobuPay est adapté au marché calédonien (XPF).
- **Conséquences éventuelles** : En développement local, le webhook MobuPay ne peut pas joindre localhost — tester la confirmation nécessite un tunnel (ngrok/cloudflared) ou l'environnement déployé ; l'interface l'explique.
- **Statut** : Validée

### DEC-028 — Discovery (v1+v2), notifications, messagerie pro, récurrence d'abonnement

- **Date** : 2026-12-22
- **Contexte** : Suite de la PHASE 4 à la demande du propriétaire.
- **Décision retenue** :
  1. **Music Discovery v1** (livrée) : annuaire des 9 familles §4.6, liens officiels uniquement, gestion admin.
  2. **Socle de notifications** : modèle générique (type, titre, lien, lu/non lu), cloche dans le header avec compteur de non-lus, page `/notifications`, marquage lu/tout lu. Sert Discovery, messagerie et abonnements.
  3. **Suivi d'artistes (Discovery v2)** : bouton « Suivre » sur les ressources ; à chaque nouvelle ressource publiée d'un artiste suivi, notification aux abonnés de cet artiste.
  4. **Messagerie professionnelle v1** : conversations à deux dans le **contexte booking** (une conversation ne peut s'ouvrir qu'entre le créateur d'une offre et un candidat de cette offre), fil de messages avec rafraîchissement automatique (polling — le temps réel socket.io viendra avec le cadrage §17), notification au destinataire, non-lus comptés. Boutons « Contacter » côté pro (candidatures) et côté DJ (mes candidatures).
  5. **Récurrence d'abonnement** : un paiement encaissé **prolonge** l'abonnement (base = max(maintenant, fin actuelle) + 30 j) ; vérification périodique côté serveur : rappel notifié 3 jours avant échéance, expiration automatique (statut retiré + notification + bouton Renouveler dans le profil). L'abonnement récurrent automatique via l'API /subscriptions de MobuPay attendra la clé marchande.
- **Conséquences éventuelles** : Aucune dépendance nouvelle (polling en attendant socket.io).
- **Statut** : Validée

### DEC-029 — Kit UX « friendly » et CAPTCHA Turnstile

- **Date** : 2026-12-22
- **Contexte** : Le propriétaire demande une amélioration considérable de l'UX et un CAPTCHA.
- **Décision retenue** :
  1. **CAPTCHA Cloudflare Turnstile** (invisible pour la quasi-totalité des humains, gratuit, respectueux de la vie privée) sur les points abusables : inscription, mot de passe oublié, renvoi de vérification. Vérification serveur (siteverify) ; la connexion reste protégée par le rate limiting seul (anti-friction). Clés de test officielles Cloudflare par défaut (toujours valides) — les vraies clés (`TURNSTILE_SITE_KEY`/`TURNSTILE_SECRET_KEY`, .env) à créer avant la production.
  2. **Kit UX** : système de toasts (succès/erreur, auto-disparition), loader waveform animé à la charte remplaçant les textes « Chargement… », page 404 dédiée, remontée en haut de page à chaque navigation, état actif des liens du header, transition d'apparition douce des pages.
- **Alternatives envisagées** : Google reCAPTCHA (écarté : puzzles pénibles + vie privée), hCaptcha (écarté : plus intrusif que Turnstile).
- **Statut** : Validée

### DEC-030 — Catalogue Academy en liste + cours DDJ-GRV6 avec schéma pédagogique

- **Date** : 2026-12-22
- **Contexte** : Le propriétaire juge le catalogue en cards « pas gérable et illisible » et demande un cours débutant expliquant chaque bouton de la DDJ-GRV6 avec une image, en plusieurs chapitres.
- **Décision retenue** :
  1. **Catalogue Academy en LISTE** : une rangée pleine largeur par cours (badge niveau, nb leçons + durée, titre, description clampée 2 lignes, progression + CTA Commencer/Continuer/Revoir), mobile-first.
  2. **Cours « Prendre en main la DDJ-GRV6 »** (8 chapitres + QCM, slug prise-en-main-ddj-grv6) appuyé sur un **schéma pédagogique SVG original DeckLab** (18 pastilles numérotées, /uploads/academy/ddj-grv6-schema.svg) — dessin original simplifié, PAS une photo du produit (droits), renvoi au manuel officiel AlphaTheta pour les détails qui varient selon logiciel/mises à jour.
- **Alternatives envisagées** : photo constructeur (écartée : droits d'auteur), grille de cards densifiée (écartée : demande explicite d'une liste).
- **Statut** : Validée

### DEC-031 — Séparation de stems locale par Demucs (DJ Tools complet)

- **Date** : 2026-12-23
- **Contexte** : Le propriétaire demande que la séparation de stems — dernier outil DJ Tools « à venir » — devienne opérationnelle. Elle exige un traitement IA côté serveur (CLAUDE.md §2 : Python/FFmpeg en traitements futurs).
- **Décision retenue** :
  1. **Moteur Demucs (htdemucs, Meta, licence MIT) exécuté localement** sur le serveur via le venv Python du projet (`backend/python/venv`, Python 3.14 + torch 2.16 CPU, demucs 4.1 — sans torchaudio ni FFmpeg) : gratuit, aucune donnée transmise à un tiers. Installation réalisée personnellement par le propriétaire (§3).
  2. **Accès réservé aux connectés**, quota v1 de **3 séparations / jour / utilisateur** (remplacé à terme par les quotas par offre, §9).
  3. **Limites** : MP3/WAV/FLAC/OGG, 50 Mo max (M4A/AAC attendront FFmpeg) ; sortie MP3 192 kbps.
  4. **Modes** : 2 stems (acapella/instrumental) et 4 stems (voix/batterie/basse/autres) dès la v1.
  5. **Confidentialité et disque** : stems servis uniquement au propriétaire via l'API (jamais en statique), source supprimée après traitement, **rétention 24 h** avec purge automatique.
  6. **File d'attente stricte** (1 traitement à la fois, plafond 8) et durée annoncée honnêtement (~3-10 min par morceau sur CPU).
- **Alternatives envisagées** : API externe payante type LALAL.ai (écartée : coût par morceau, fichiers des utilisateurs transmis à un tiers) ; Python 3.12 dédié (écarté : wheels PyPI confirmés disponibles pour Python 3.14).
- **Conséquences éventuelles** : dépendances serveur nouvelles (venv Python + demucs, hors npm) ; prévoir CPU/RAM dimensionnés en production, et FFmpeg pour élargir les formats.
- **Statut** : Validée

### DEC-032 — Redesign du hub DJ Tools (catégories + cartes enrichies)

- **Date** : 2026-12-23
- **Contexte** : Le propriétaire juge les cartes du hub `/tools` « pas terribles » et demande une amélioration du design et de l'UX.
- **Décision retenue** :
  1. **Regroupement des outils en 3 catégories** avec intertitres mono + filet dégradé : Tempo & tonalité (5), Traitement audio (4), Préparation de set (3, dont une passerelle vers l'AI Set Builder pour la découvrabilité).
  2. **Cartes enrichies** : pastille d'icône en dégradé violet, hiérarchie titre Audiowide / description, **badges honnêtes** (« 100 % local » pour les outils navigateur, « IA serveur », « Connexion requise »), flèche révélée au survol, halo haut de carte au hover, état focus-visible accessible. Mobile-first (1 colonne → 2 → 3 → 4 à partir de xl).
- **Alternatives envisagées** : liste pleine largeur façon catalogue Academy (écartée : 12 entrées courtes sans progression ni CTA contextuel — la grille reste plus adaptée) ; recherche/filtre (écartée : inutile pour 12 entrées).
- **Conséquences éventuelles** : nouvelles clés i18n (groupes, badges, carte setbuilder) ; soumis à validation visuelle du propriétaire.
- **Statut** : Validée (demande explicite) — rendu visuel à valider

### DEC-033 — Sept nouveaux DJ Tools (IDEA-001 à IDEA-007)

- **Date** : 2026-12-23
- **Contexte** : Le propriétaire valide en bloc (« fait tout ») les 7 idées d'outils proposées dans IDEAS.md.
- **Décision retenue** : Développement des 7 outils, tous **100 % locaux au navigateur** (aucune dépendance nouvelle, bibliothèque d'analyse maison `utils/analysis.js` : FFT radix-2, chromagramme, profils de Krumhansl-Schmuckler, BS.1770 approché) :
  1. **Détection de BPM** `/tools/bpm-detect` (passe-bas 150 Hz → pics d'énergie → histogramme d'intervalles replié 85-170, candidats alternatifs).
  2. **Détection de clé** `/tools/key-detect` (chromagramme FFT 8192 corrélé aux 24 profils majeur/mineur → Camelot + Open Key + alternatives, présentée comme estimation).
  3. **Notations de clés** `/tools/keys` (table Camelot ↔ Open Key ↔ classique, filtre, noms FR solfège).
  4. **Tracklist horodatée** `/tools/tracklist` (Artiste - Titre ; mm:ss → horodatages cumulés, copie + export .txt).
  5. **Minuteur de set** `/tools/settimer` (presets 30/60/90/120, alertes bip+flash mi-set/10 min/5 min/fin, Wake Lock).
  6. **Analyse de loudness** `/tools/loudness` (LUFS intégré approché BS.1770, pic, PLR, écarts vs cibles club/streaming/broadcast).
  7. **Calculateur de cachet** `/tools/fee` (taux horaire, préparation, déplacement, matériel, majorations, 5 devises dont XPF, fourchette −10 %/+15 %, récap copiable, avertissement « indicatif »).
  Le hub passe à **4 catégories** (Tempo & rythme / Tonalité & harmonie / Traitement audio / Préparation & métier — 19 cartes avec la passerelle Set Builder).
- **Alternatives envisagées** : bibliothèques d'analyse tierces type essentia.js (écartées : lourdes, l'implémentation maison suffit pour des estimations honnêtes).
- **Conséquences éventuelles** : les détections BPM/clé/LUFS sont des **estimations** (annoncé dans chaque interface) ; brique `analysis.js` réutilisable pour le Library Manager et le Mix Analyzer.
- **Statut** : Validée

### DEC-034 — Avis professionnels & suivi de paiement (§5.5-5.7)

- **Date** : 2026-12-23
- **Contexte** : Le propriétaire choisit ce module comme prochain chantier (« application complète ») et valide les 7 décisions proposées.
- **Décision retenue** :
  1. Note globale /5 obligatoire + 11 critères du cadrage en optionnel (moyennes par critère affichées à partir de 2 notes).
  2. Badge « Prestation vérifiée » automatique si candidature acceptée via DeckLab sur une offre de l'établissement ; sinon avis publié non vérifié.
  3. Publication immédiate, modération a posteriori : signalement (cible « avis »), retrait motivé et journalisé par l'admin, rétablissement possible. Aucune fonctionnalité ne permet de payer pour supprimer un avis.
  4. Un avis par DJ et par établissement (index unique), modifiable avec historique (10 derniers instantanés), supprimable par l'auteur. Auto-avis bloqué (pro revendicataire).
  5. Paiement : 6 statuts du cadrage + délai convenu + date effective ; aucun montant stocké ; justificatif fichier PRIVÉ (jamais servi statiquement, modération uniquement).
  6. Interrupteur global `reviews.enabled` (Paramètres admin) — conformité juridique à étudier avant ouverture publique (§5.7).
  7. Agrégats sur la fiche : moyenne, nombre, % de paiements conformes (fiabilité de paiement).
  Anti-abus : 5 dépôts/24 h/utilisateur, e-mail vérifié requis (connexion), charte affichée, transparence nombre/ancienneté. Notifications : pro prévenu d'un nouvel avis, DJ prévenu d'une réponse.
- **Alternatives envisagées** : modération a priori (écartée : goulet d'étranglement, le signalement + retrait couvre le besoin v1) ; 12 notes obligatoires (écarté : friction excessive).
- **Conséquences éventuelles** : étude de conformité juridique avant la prod (interrupteur prêt) ; « Gestion des avis » de la PHASE 3 (reportée) désormais livrée.
- **Statut** : Validée

### DEC-036 — Pack de 7 cours DJ originaux (catalogue Academy étoffé)

- **Date** : 2026-12-23
- **Contexte** : Le propriétaire demande « plein de cours DJ » à publier dans l'Academy (il les retouchera ensuite), en s'inspirant des THÉMATIQUES d'un catalogue de formations DJ existant (formationmaoetdj.com : mix multi-genres, mashup, techniques de mix) — sans copier aucun contenu (droits d'auteur).
- **Décision retenue** : 7 cours 100 % originaux rédigés et publiés (43 leçons, 129 questions de QCM, ~660 minutes de contenu), couvrant un cursus DJ complet :
  1. « Les bases du DJing : ton premier mix de A à Z » (débutant, 7 leçons)
  2. « Beatmatching : caler deux morceaux à l'oreille » (intermédiaire, 6)
  3. « Mixer propre : gain, EQ et niveaux maîtrisés » (débutant, 6)
  4. « Le mix harmonique en pratique » (intermédiaire, 6)
  5. « Construire un mashup » (intermédiaire, 6 — avec leçon dédiée au cadre légal : sources officielles, pas de diffusion sans autorisation)
  6. « Mixer tous les styles : house, hip-hop, afro & open format » (intermédiaire, 6 — styles afro-caribéens inclus, pertinents pour la Nouvelle-Calédonie)
  7. « Mixer en soirée : lire le public et construire ta nuit » (avancé, 6)
  Les cours renvoient vers les outils DeckLab existants (Camelot, stems, loudness, minuteur, cachet, Discovery) — maillage interne de l'écosystème. Seed idempotent `npm run academy:seed:pack` (jamais d'écrasement : l'admin prime).
- **Alternatives envisagées** : seed en brouillon (écarté : demande explicite de mise en ligne) ; copie/adaptation du contenu du site de référence (écarté absolument : contrefaçon).
- **Conséquences éventuelles** : le propriétaire retouchera les contenus via l'admin ; traductions EN des cours à prévoir avec l'i18n des contenus.
- **Statut** : Validée

### DEC-035 — Refonte de l'Academy (inspiration digitalpainting.school)

- **Date** : 2026-12-23
- **Contexte** : Le propriétaire demande une refonte de l'Academy en s'inspirant de digitalpainting.school (analysé en navigateur : parcours par objectif, cartes cursus immersives avec timeline d'étapes, hero de fiche plein écran, badges, freemium clair). Validée par « go refonte ».
- **Décision retenue** :
  1. **Catalogue `/academy`** : bandeau de **statistiques réelles** calculées en base (formations, leçons, heures, questions — jamais de chiffres inventés, §11), bloc « Ton parcours » en 4 étapes numérotées (choisis → apprends → valide le QCM 70 % → débloque), filtres de niveau en **cartes-radio** avec icônes, **cartes de cours immersives** (cover en fond + dégradé Néon Club, aperçu du programme : 3 premières leçons numérotées + « +X autres », badges honnêtes Gratuit / Leçon 1 libre / X questions de QCM / Mis à jour {date}, progression personnelle, CTA contextuel), grille 2 colonnes desktop.
  2. **Fiche cours** : hero immersif pleine largeur (cover + voile dégradé), badges pills, CTA, **programme en timeline verticale** (pastilles numérotées / ✓ validées / 🔒 verrouillées reliées par un filet), colonnes avec aside sticky : **« Ce que tu sauras faire »** (nouveau champ `outcomes`, 10 max, éditable dans l'admin) et encart « Comment ça marche ».
  3. **Lecteur de leçon** : barre de progression du cours en tête + **sommaire latéral sticky** (desktop) avec états des leçons.
  4. **Backend** : `GET /api/academy/stats/public` (agrégation réelle), champ `outcomes` sur CourseModel, catalogue enrichi (quizCount + hasQuiz par leçon) **sans jamais exposer le contenu des QCM**.
  5. **Non repris de DPS** : étoiles/avis de cours (aucun système d'avis de formations — en afficher serait un faux signal). Consigné en IDEA-008.
- **Alternatives envisagées** : reprise du vert/crème de DPS (écarté : charte Néon Club violette impérative — DEC-013) ; stats marketing gonflées façon DPS (écarté : interdiction des fausses statistiques).
- **Conséquences éventuelles** : champ `outcomes` vide sur les cours existants tant que le propriétaire ne le remplit pas (section masquée dans ce cas).
- **Statut** : Validée

### DEC-037 — Monétisation v2 : offre Academy, palier gratuit et crédits IA rechargeables

- **Date** : 2026-12-23
- **Contexte** : Le propriétaire demande un abonnement mensuel dédié à l'Academy (IDEA-009) et des quotas IA par offre avec recharge payante à l'épuisement, sans jamais perdre d'argent (IDEA-010).
- **Décision retenue** :
  1. **Offre « Academy »** ajoutée au système de plans (prix à fixer dans l'admin, paiement MobuPay existant). **Palier gratuit : les 2 premières leçons de chaque cours** ; l'intégralité est réservée aux abonnés Academy, DJ Plus, DJ Pro (vérification côté serveur dans le contrôleur Academy : lecture, QCM et validation). **Droits acquis** : un élève ayant déjà validé des leçons payantes avant ce changement conserve l'accès aux cours entamés.
  2. **Crédits IA** : solde par utilisateur (inclus mensuels réinitialisés tous les 30 j selon l'offre — free 10, academy 20, dj_plus 60, dj_pro 200, configurables via quotas.monthlyCredits — + crédits ACHETÉS permanents). Coûts par action configurables (Paramètres `credits.costs`, défauts : Set Builder 1, stems 5, rapport Mix Analyzer 2). **Packs de recharge** payés via MobuPay (Paramètres `credits.packs`, défauts 50/5 €, 150/12 €, 400/25 €). Garde-fous : débit AVANT traitement, remboursement automatique sur échec technique, jamais de solde négatif (débits conditionnels atomiques), journal complet (CreditTransaction). Les anciens plafonds journaliers (10 set builder, 3 stems) sont supprimés au profit des crédits.
  3. UI : panneau Crédits dans le profil (solde, barème, packs), bandeau solde + coût sur chaque outil consommateur, erreurs 402 explicites.
- **Alternatives envisagées** : facturation à l'acte sans abonnements (écartée : le cadrage §9 repose sur les abonnements) ; crédits achetés expirants (écartés : argent encaissé = acquis, condition d'acceptabilité de la recharge).
- **Conséquences éventuelles** : scripts `credits:setup` exécuté ; prix des offres/packs à calibrer par le propriétaire au-dessus des coûts réels (API Claude + CPU).
- **Statut** : Validée

### DEC-038 — Finitions Academy : covers originales et acquis

- **Date** : 2026-12-23
- **Décision retenue** : 8 covers SVG originales DeckLab (identité Néon Club, motifs par thème de cours) posées sur les cours sans cover, et « Ce que tu sauras faire » (outcomes) rédigés pour les 9 formations. Script idempotent `academy:finitions` (ne remplace jamais un réglage admin).
- **Statut** : Validée

### DEC-039 — Mix Analyzer v1 (local + rapport IA en crédits)

- **Date** : 2026-12-23
- **Contexte** : CLAUDE.md §4.8 ; la bibliothèque analysis.js (DEC-033) fournit déjà les briques.
- **Décision retenue** : Page `/mix-analyzer` (connectés). **L'audio ne quitte jamais le navigateur** : analyse locale économe en mémoire (rendu mono 11 025 Hz unique, passe-bas maison) — BPM par segment de 60 s + BPM principal/stabilité, courbe d'énergie RMS, loudness intégré approché, pic, % d'échantillons écrêtés. Le **« Rapport d'amélioration personnalisé »** est généré par Claude à partir des MÉTRIQUES uniquement (jamais l'audio), coûte des crédits (défaut 2), avec garde-fou anti-invention (le prompt impose de ne s'appuyer que sur les mesures).
- **Alternatives envisagées** : upload du mix au serveur (écarté : coût de bande passante/stockage, confidentialité, et inutile — les métriques suffisent à l'IA).
- **Statut** : Validée

### DEC-040 — Statistiques de fiche pour l'espace pro

- **Date** : 2026-12-23
- **Décision retenue** : Comptage des vues quotidiennes des fiches publiques (VenueDailyStat, upsert non bloquant), endpoint `/api/venues/:id/stats` réservé au gestionnaire de la fiche : vues sur 30 jours (graphique), offres ouvertes, candidatures (totales/en attente), avis et fiabilité de paiement. Panneau « Stats » dans Mes établissements. Socle des statistiques de campagnes (§8).
- **Statut** : Validée

### DEC-041 — PWA : DeckLab installable

- **Date** : 2026-12-23
- **Décision retenue** : Manifest complet (icônes 192/512 originales générées — carré sombre arrondi + waveform violette —, favicon), service worker simple et sûr : navigations réseau-d'abord avec repli hors-ligne sur le shell, assets statiques cache-d'abord, **jamais de cache sur /api ni sur les fichiers privés** (stems, justificatifs). Enregistré en production uniquement.
- **Statut** : Validée

### DEC-042 — Newsletter publique et e-mails de cycle de vie

- **Date** : 2026-12-23
- **Contexte** : Demande du propriétaire : inscription newsletter SANS compte, gérée depuis l'admin (IDEA-012 élargie).
- **Décision retenue** :
  1. **Newsletter** : formulaire public dans le footer (rate-limité 5/h/IP), e-mail de bienvenue avec **lien de désinscription signé par jeton** dans chaque envoi, réponse identique si déjà inscrit (anti-énumération). Admin : liste/recherche/désinscription + **envoi de campagnes** (HTML simple, envoi séquentiel throttlé en arrière-plan, journalisé).
  2. **Cycle de vie** : relance de progression Academy (cours commencé, inactif 7 jours, non terminé) — maximum un e-mail par 3 semaines par progression, 40 par passage, opt-out dans le profil (`emailPrefs.lifecycle`), scheduler 12 h.
- **Alternatives envisagées** : double opt-in (reporté : simple opt-in + bienvenue + désinscription un clic, suffisant au lancement ; à réévaluer avec le volume) ; annonces automatiques de nouveaux cours (reporté : passe par les campagnes manuelles).
- **Statut** : Validée

### DEC-043 — Documents légaux et bandeau cookies

- **Date** : 2026-12-23
- **Contexte** : Demande du propriétaire : mentions légales, CGV, CGU et information cookies à la première visite.
- **Décision retenue** : Trois documents en markdown **éditables dans Administration → Paramètres** (clés legal.mentions/cgu/cgv), amorcés par des MODÈLES sérieux adaptés à DeckLab (avis, booking, abonnements 30 j sans tacite reconduction, crédits, XPF/MobuPay) avec des champs [À COMPLÉTER] (identité, RIDET, hébergeur, droit applicable) — **à faire valider par un professionnel du droit avant production** (chaque modèle l'affiche). Pages publiques `/legal/:doc` + liens footer. **Bandeau cookies informatif** à la première visite : DeckLab n'utilisant que des cookies strictement nécessaires (session, préférences), pas de consentement requis — le bandeau informe et renvoie aux mentions.
- **Statut** : Validée

### DEC-044 — Live Requests : demandes du public par code/QR (IDEA-013)

- **Date** : 2026-12-23
- **Décision retenue** : Sessions de soirée à code court (6 caractères sans ambiguïté, TTL 24 h, 3 max par hôte). Page publique `/p/CODE` **hors layout** (ultra-légère, mobile), SANS compte : proposer un titre, voter (jeton local par appareil, un titre identique devient un vote), polling 5 s. Côté DJ `/party` : code géant à afficher, partage natif/copie, suspension des demandes, marquer joué/rejeté, file triée par votes. Anti-abus : 20 actions/10 min/IP, 150 demandes en attente max. Gratuit en v1 (adoption d'abord) — QR image à ajouter quand le propriétaire installera `qrcode.react` (noté).
- **Statut** : Validée

### DEC-045 — Mode cabine (IDEA-020)

- **Date** : 2026-12-23
- **Décision retenue** : Écran `/booth` plein-écran pensé tablette en cabine : minuteur compact, file Live Requests de la soirée active (traitable en un geste), notes de soirée (localStorage), Wake Lock. Carte dans le hub Outils.
- **Statut** : Validée

### DEC-046 — Matching offres ↔ DJs (IDEA-014)

- **Date** : 2026-12-23
- **Décision retenue** : Score simple et EXPLICABLE (styles communs ×15, même ville +25 / pays +15 / mobilité +8, expérience vs niveau, profil complet +6 ; seuil 25). À la publication d'une offre : notification + e-mail (opt-out `emailPrefs.gigAlerts`, préférence dans le profil) aux 50 meilleurs DJs correspondants, en arrière-plan throttlé. Côté pro : bouton « DJs suggérés » par offre (profils publics, raisons affichées).
- **Statut** : Validée

### DEC-047 — Coach IA personnel (IDEA-015, « Coach IA » du cadrage §9)

- **Date** : 2026-12-23
- **Décision retenue** : Chat `/coach` (connectés, 1 crédit/message). Le serveur construit le contexte RÉEL (progression par formation, prochaine leçon, profil) et l'injecte en système ; règles anti-invention et périmètre DJing strict ; historique conservé côté client (serveur sans état). Suggestions de départ (plan de la semaine, prochain cours…).
- **Statut** : Validée

### DEC-048 — Gamification : XP, niveaux, badges, séries (IDEA-016)

- **Date** : 2026-12-23
- **Décision retenue** : XP serveur sur événements réels (leçon validée +20, formation terminée +120, rapport mix +15, soirée Live +10, participation concours +25, victoire +150). 6 niveaux (Rookie → Icon), série de jours actifs, 8 badges, notifications de passage de niveau/badge. Panneau dans le profil (barre d'XP, flamme de série, badges) + **défi de la semaine** éditable dans Paramètres (clé `challenge.week`). Stats publiques (niveau, XP, formations terminées) exposées sur le profil DJ public — données réelles uniquement.
- **Statut** : Validée

### DEC-049 — EPK : press kit automatique (IDEA-017)

- **Date** : 2026-12-23
- **Décision retenue** : Page publique `/epk/:id` (profils publics) élégante et **imprimable en PDF** (CSS print clair) : bio, styles, zone, stats DeckLab réelles, démos, références, lien de contact. Bouton « Améliorer ma bio avec l'IA » dans le profil (1 crédit, réécriture SANS invention de faits, l'utilisateur relit avant d'enregistrer).
- **Statut** : Validée

### DEC-050 — Concours de mix mensuel (IDEA-019)

- **Date** : 2026-12-23
- **Décision retenue** : Concours par mois (thème markdown), participations par LIEN externe (SoundCloud/Mixcloud/YouTube — pas d'hébergement audio), 1 mix/utilisateur, phase de vote (1 voix/utilisateur, déplaçable, pas d'auto-vote), clôture = vainqueur automatique au plus de votes (+150 XP) sauf choix admin. Page publique `/contest` + palmarès du mois précédent + lien footer ; écran admin Concours (création, statuts, suppression de participation).
- **Statut** : Validée

### DEC-051 — Analyseur de bibliothèque web (IDEA-018)

- **Date** : 2026-12-23
- **Décision retenue** : Outil `/tools/library` 100 % local : sélection d'un DOSSIER (webkitdirectory), analyse séquentielle jusqu'à 300 fichiers (BPM, clé Camelot, pic dBFS, durée — briques analysis.js), progression annulable, détection de doublons probables (nom normalisé + durée), tableau triable, export CSV. Préfigure le Library Manager desktop (§4.3).
- **Statut** : Validée

### DEC-052 — Refonte de l'administration : éditeur de newsletter visuel, dashboard global, navigation groupée

- **Date** : 2026-12-23
- **Contexte** : Le propriétaire veut une admin utilisable par un non-développeur, en particulier pour créer des campagnes de newsletter sans écrire de HTML.
- **Décision retenue** :
  1. **Éditeur d'e-mail VISUEL** (zéro dépendance : contentEditable + execCommand) : barre d'outils complète (titres, gras/italique/souligné, couleur violette, listes, alignements, liens, images par URL, **bouton d'action** stylé, séparateur, annuler/rétablir, effacer la mise en forme), zone d'édition « fond clair » fidèle au rendu final, **aperçu en direct** dans le gabarit e-mail DeckLab (tableau HTML compatible clients mail, fond clair pour la délivrabilité, logo, pied de page).
  2. **Flux sécurisé** : bouton « M'envoyer un test » (envoi à l'adresse de l'admin uniquement, préfixe [TEST]) avant l'envoi réel ; confirmation explicite.
  3. **Campagnes historisées** (modèle Campaign : sujet, contenu, destinataires, envoyés, statut, auteur) avec onglet Historique ; progression d'envoi mise à jour pendant la campagne.
  4. **Écran Newsletter réorganisé en onglets** : Nouvelle campagne / Historique / Abonnés.
  5. **Dashboard global** : indicateurs réels de TOUTE la plateforme (utilisateurs, établissements/vérifiés, formations, offres/candidatures, avis, signalements en attente — alerte visuelle —, abonnés newsletter, soirées Live, paiements encaissés avec total XPF), cartes cliquables vers les sections.
  6. **Navigation admin groupée** : sections Pilotage / Contenu / Communauté / Business / Système avec intertitres (desktop), filtrage modérateur conservé.
- **Alternatives envisagées** : éditeur riche tiers type TipTap/Quill (écarté : dépendance à installer, execCommand couvre le besoin e-mail simple) ; stockage des brouillons de campagne (reporté).
- **Statut** : Validée

---

### DEC-053 — Générateur de QR code maison (sans dépendance) + passe de contraste globale

- **Date** : 2026-12-23
- **Contexte** : Le QR code des soirées Live Requests ne s'affichait pas (il dépendait d'une bibliothèque `qrcode.react` jamais installée). Le propriétaire a aussi signalé des pastilles illisibles hors admin.
- **Décision retenue** :
  1. **Générateur QR 100 % maison** (`frontend/src/utils/qrcode.js`, zéro dépendance) : QR version 4 (33×33), correction d'erreur L, mode octets, masque 0 — suffisant pour les URL `decklab…/p/CODE` (≤ 78 octets). Mathématiques validées par vecteurs de test publics (bits de format BCH, division Reed-Solomon GF(256)).
  2. Composant réutilisable `<QrCode value size label />` (SVG sur carte blanche avec zone de silence réglementaire) intégré à l'écran hôte Live Requests et au mode cabine.
  3. **Contraste des pastilles unifié** : base `.dl-pill` avec texte clair + fond légèrement teinté, variantes colorées à fond teinté ; chips des outils, badges Academy et pills sur visuels de cours passés sur fond opaque.
- **Alternatives envisagées** : installer `qrcode.react` (écarté : dépendance supplémentaire à faire valider/installer alors que le besoin est figé et borné).
- **Statut** : Validée

### DEC-054 — DJ Map : bâtiments 3D et recentrage sur l'établissement sélectionné

- **Date** : 2026-12-23
- **Contexte** : Demande du propriétaire : « possibilité de mettre une map 3D où on voit les immeubles… et au clic sur un établissement la map doit se recentrer ».
- **Décision retenue** :
  1. **Bâtiments 3D** : couche `fill-extrusion` sur la source `composite`/`building` du style Mapbox dark-v11 (hauteurs OpenStreetMap), visible à partir du zoom 15, teinte violette sombre `#241b3a` cohérente avec la charte, insérée sous les étiquettes, `antialias: true`.
  2. **Bouton « 3D »** superposé à la carte (actif par défaut) : bascule l'inclinaison de la caméra (55° ↔ 0°) et la visibilité de la couche de bâtiments.
  3. **Recentrage** : clic sur un point de la carte ou sur un élément de la liste → `flyTo` vers l'établissement (zoom ≈ 15,8, caméra inclinée en mode 3D).
  4. **Correctif de fond** : la carte était détruite/recréée à chaque changement d'URL (`setSearchParams` de react-router change d'identité à chaque navigation et figurait dans les dépendances de l'effet d'initialisation) — c'est ce qui empêchait tout recentrage. Passage par une ref stable.
- **Alternatives envisagées** : style « Mapbox Standard » 3D natif (écarté : rupture visuelle avec le style dark personnalisé et les couches existantes) ; terrain 3D DEM (reporté, sans intérêt en ville).
- **Statut** : Validée

### DEC-055 — Live Requests : écran de salle, QR en cabine, exclusions d'appareils et anti-spam renforcé

- **Date** : 2026-12-23
- **Contexte** : Demande du propriétaire : QR code aussi en mode cabine, une page pleine diffusable sur les écrans du club, un anti-spam maximal et la possibilité de bannir un utilisateur temporairement ou définitivement — le banni devant le voir sur son interface quand il scanne.
- **Décision retenue** :
  1. **Écran de salle** (`/p/CODE/screen`, public, hors layout) : page plein écran pensée TV/projecteur — QR géant, code, lien, top 8 des demandes en direct (poll 7 s), tailles fluides (clamp), écran maintenu allumé (Wake Lock), bouton plein écran discret. Accessible depuis l'écran hôte et le mode cabine (« Écran de salle », nouvel onglet).
  2. **QR en mode cabine** : petit QR scannable à côté du code public dans le panneau « Demandes du public ».
  3. **Exclusions par appareil** : l'hôte peut exclure l'appareil (jeton client anonyme) à l'origine d'une demande — 15 min, 1 h ou définitif (durée de la soirée). Ses demandes en attente sont retirées de la file. Liste des exclus avec réintégration en un clic. L'exclusion est portée par la soirée (`party.bans`), jamais par un compte : le public reste sans compte.
  4. **Le banni le voit** : la réponse publique signale le ban du jeton appelant ; la page affiche un bandeau explicite (« exclu jusqu'à HH:MM » ou « pour cette soirée ») à la place du formulaire, votes désactivés — y compris dès le scan du QR.
  5. **Anti-spam renforcé** (en plus du rate limit IP 20/10 min existant et de la fusion des doublons en vote) : maximum 3 demandes en attente par appareil, délai minimum de 60 s entre deux demandes d'un même appareil. La fusion en vote d'un titre déjà demandé reste permise pendant le délai.
- **Alternatives envisagées** : bannissement par IP (écarté : IP partagée par tout le club en Wi-Fi) ; CAPTCHA (écarté : friction excessive en soirée, le trio rate-limit + cooldown + ban couvre le besoin).
- **Statut** : Validée

### DEC-056 — Annuaire public des DJs et personnalisation par abonnement (IDEA-029)

- **Date** : 2026-12-23
- **Décision retenue** : page publique `/djs` (recherche nom/pays/style, pagination, lien header « DJs ») ; cartes avec bannière, couleur d'accent et accroche personnalisables — réservées aux plans payants DJ Plus/DJ Pro (contrôle serveur, affichées tant que le plan est actif ; l'abonnement Academy, dédié à l'apprentissage, ne les débloque pas) ; badge PRO pour DJ Pro ; classement au MÉRITE (XP d'activité) — jamais au paiement (CLAUDE.md §8) ; upload de bannière `/uploads/covers` (4 Mo).
- **Statut** : Validée

### DEC-057 — RGPD et sécurité des comptes (IDEA-028)

- **Date** : 2026-12-23
- **Décision retenue** :
  1. **Sessions révocables** : chaque JWT porte un `jti` vérifié en base ; liste des sessions actives dans le profil avec déconnexion à distance ; migration douce des anciens cookies (aucune déconnexion forcée).
  2. **2FA TOTP maison** (RFC 6238, sans dépendance, validée par les vecteurs de test officiels) : QR `otpauth://` rendu par le générateur QR maison (étendu à la version 5 — 106 octets), clé manuelle en secours, code demandé à la connexion.
  3. **Alerte e-mail** à la connexion depuis un appareil inconnu (empreinte navigateur hachée).
  4. **Export RGPD** : JSON téléchargeable de toutes les données (compte, progression, avis, paiements, candidatures, crédits, stems, soirées, notifications, concours), secrets exclus.
  5. **Suppression de compte en libre-service** (mot de passe requis, interdit au superadmin) : contenus supprimés ou anonymisés ; paiements conservés anonymisés (obligation comptable) ; fiches établissements conservées sans lien ; statistiques d'avis recalculées.
- **Statut** : Validée

### DEC-058 — Abonnements : relances, facturation, codes promo, essai (IDEA-023)

- **Date** : 2026-12-23
- **Décision retenue** : MobuPay (liens de paiement) n'offrant pas de prélèvement récurrent, le cycle est : e-mails de relance J-7 et J-1 avec lien de renouvellement + notification J-3 existante + e-mail et rétrogradation automatique à l'expiration. Factures numérotées séquentiellement (`FA-AAAA-00001`, compteur atomique en Settings) attribuées à l'encaissement, écran imprimable `/invoice/:ref` (vendeur configurable : Paramètres → `legal.seller`), liste « Mes paiements & factures » dans le profil. Codes promo en pourcentage (max 90 %, consommés à l'encaissement, plafond d'usages, expiration, CRUD dans l'admin Offres). Période d'essai configurable (`trial.days`, `trial.plan` en Settings), une par compte à vie, bouton sur la section Offres.
- **Statut** : Validée

### DEC-059 — Academy v3 : vidéos, certificats, parcours guidés (IDEA-025)

- **Date** : 2026-12-23
- **Décision retenue** : vidéo par leçon (upload MP4/WebM 300 Mo servi via l'API avec contrôle d'accès identique au contenu — jamais en statique — OU lien YouTube/Vimeo intégré) ; reprise de lecture (position sauvegardée toutes les 10 s) ; certificats de fin de cours (toutes leçons validées) imprimables avec QR de vérification publique `/verify-certificate/:id` ; parcours guidés (suite ordonnée de cours, progression affichée, CRUD admin).
- **Statut** : Validée

### DEC-060 — Contenu bilingue FR/EN avec brouillons IA (IDEA-026)

- **Date** : 2026-12-23
- **Décision retenue** : champ `translations.en` sur les cours (titre, description, acquis, leçons, QCM — ordre des options préservé, bonne réponse partagée avec la base) et les articles (titre, extrait, contenu) ; le public anglophone reçoit la traduction avec repli français champ par champ ; bouton admin « 🌍 EN » générant un brouillon par IA (service Claude existant, JSON strict, markdown préservé) à relire avant publication. Interface déjà bilingue ; e-mails déjà FR/EN.
- **Statut** : Validée

### DEC-061 — DJ Map : import OpenStreetMap et contributions (IDEA-027)

- **Date** : 2026-12-23
- **Décision retenue** : import admin depuis l'API Overpass (clubs, bars, casinos, salles autour d'une ville) avec prévisualisation, sélection, déduplication par identifiant OSM et **attribution ODbL « © les contributeurs d'OpenStreetMap » portée sur chaque fiche** (conformité CLAUDE.md §5.2 — source ouverte sous licence autorisant la réutilisation avec attribution) ; fiches importées NON vérifiées. Proposition communautaire de lieux (« Proposer un lieu » sur la carte, 3/jour/utilisateur, anti-doublon, géocodage serveur, admins notifiés). Bouton « Autour de moi » (géolocalisation avec consentement) et bouton « Itinéraire » sur les fiches.
- **Statut** : Validée

### DEC-062 — SEO des pages publiques (IDEA-024)

- **Date** : 2026-12-23
- **Décision retenue** : SANS migration (Next.js exclu par le cadrage) — en production, Express injecte dans index.html le titre, la meta description et les balises Open Graph correspondant à la route (pages statiques + articles, cours et profils DJ depuis la base) avant de servir le build ; `sitemap.xml` généré depuis la base (pages, articles, cours, profils publics, fiches) ; `robots.txt` (admin et profil exclus) ; titres d'onglet par écran côté SPA (hook `usePageTitle`).
- **Statut** : Validée

### DEC-063 — Temps réel en Server-Sent Events (IDEA-021)

- **Date** : 2026-12-23
- **Décision retenue** : temps réel SANS dépendance via SSE (bus d'événements en mémoire + flux `/api/party/:code/stream` public et `/api/notifications/stream` privé ; compression exclue sur les flux) : Live Requests instantanées sur la page publique, l'écran de salle, l'écran hôte et le mode cabine ; badge de notifications mis à jour dès l'arrivée. Le polling est conservé en filet de sécurité avec intervalle allongé (30-120 s) — EventSource se reconnecte seul. Alternative socket.io écartée (dépendance à valider, SSE suffit au besoin descendant ; les envois passent par les POST existants). **Notifications push Web reportées** : nécessitent la dépendance `web-push` (clés VAPID) — à valider par le propriétaire.
- **Statut** : Validée

### DEC-064 — Concours « tout fonctionnel » : lecteur intégré, loader platine, démo complète (IDEA-031)

- **Date** : 2026-12-23
- **Décision retenue** :
  1. **Lecteur de mix intégré** (composant réutilisable) : SoundCloud, Mixcloud et YouTube se jouent directement sur l'interface via leurs widgets publics officiels (iframe chargée au clic « Écouter le mix », lien externe conservé) — sur les participations au concours et les démos des profils DJ.
  2. **Loader « platine CDJ »** : le composant de chargement global (ex-waveform) devient un jog wheel en rotation (vinyle strié, macaron violet, repère magenta, anneau néon pulsant, `prefers-reduced-motion` respecté) — hérité automatiquement partout, et substitué aux chargements « texte » des écrans principaux.
  3. **Base de démonstration étendue** (`npm run demo:seed`, purge `demo:destroy`, récapitulatif `docs/COMPTES-DEMO.md`) : 7 comptes couvrant tous les rôles et paliers (dj_pro/dj_plus/academy/gratuit/pro/modérateur), concours [DÉMO] en phase de VOTE avec 3 participations (liens d'illustration) et 5 votes, amitiés, publications, sondage voté, abonnés newsletter. Le monthKey du concours démo est suffixé «-demo» (pas de collision avec un vrai concours) ; la page /contest affichant le concours actif le plus récent, clore/purger la démo pour revoir le vrai.
- **Statut** : Validée

### DEC-065 — Réseau social DJ : amis, fil, sondages, freemium (IDEA-030)

- **Date** : 2026-12-23
- **Contexte** : Demande du propriétaire, règles explicites : profil gratuit possible, mais « pour discuter, créer des sondages et partager plus de 2 publications par semaine il faut un compte payant ».
- **Décision retenue** :
  1. **Amis** : demandes directionnelles (envoyer/accepter/refuser/retirer), acceptation automatique des demandes croisées, notifications, statut d'amitié et bouton « Ajouter en ami » sur les profils publics, recherche de DJs dans l'onglet Amis.
  2. **Fil** (/community, icône header + lien footer — le badge « à venir » Communauté est retiré) : publications texte + lien, visibilité « amis uniquement » (partage privé) ou « publique », likes, suppression (auteur ou modération), pagination.
  3. **Sondages** : 2 à 4 options, un vote par personne (modifiable), barres de résultats.
  4. **Freemium contrôlé CÔTÉ SERVEUR** : compte « payant » = abonnement actif (toute offre) ou rôle pro/équipe. Gratuit : 2 publications/semaine (quota affiché), pas de sondage, pas d'ouverture de discussion. **Messagerie amis** : nouvelle conversation sans offre (gig) possible entre amis acceptés UNIQUEMENT si l'initiateur est payant ; répondre reste ouvert (sinon le payant parlerait à un mur) ; les conversations booking existantes sont inchangées.
  5. Anti-abus : rate limiting des écritures, limites de longueur, index uniques.
- **Alternatives envisagées** : commentaires sous les publications et partage de fichiers (reportés — v2 du module).
- **Statut** : Validée

### DEC-066 — Communauté v2 : pleine largeur et réseau social complet

- **Date** : 2026-12-23
- **Contexte** : Retour du propriétaire : « tu ne prends pas toute la largeur disponible » + « ajoute d'autres choses, type vraiment réseau social complet ».
- **Décision retenue** :
  1. **Mise en page pleine largeur 3 colonnes** (desktop, container 1560px) : gauche = carte profil (avatar, niveau/XP, badge payant ou quota restant, liens rapides, upsell) ; centre = composer + filtres + fil ; droite = demandes d'ami reçues (accepter/refuser en un clic) + suggestions d'amis. Colonnes latérales collantes ; une colonne en mobile.
  2. **Commentaires** sous les publications : bulles avec avatar, horodatage, suppression (auteur du commentaire, auteur du post, modération), repli au-delà de 2 avec « Voir les N commentaires », notification à l'auteur du post. Ouverts à tous les connectés (les limites payantes du cadrage ne visent que publications/sondages/discussions). Plafond 200/publication.
  3. **Photos dans les publications** : upload (jpeg/png/webp 4 Mo, /uploads/posts) avec prévisualisation dans le composer ; chemin validé côté serveur.
  4. **Lecteur intégré dans le fil** : un lien SoundCloud/Mixcloud/YouTube d'une publication s'affiche en lecteur jouable sur place (réutilisation DEC-064).
  5. **Filtres du fil** : Tout / Amis / Public / Mes publications (serveur).
  6. **Suggestions d'amis** : DJs publics non liés, triés par XP (5 max).
- **Reporté (v3)** : repartage de publications, mentions @, hashtags.
- **Statut** : Validée

### DEC-067 — E-mails pro charte Néon Club : gabarit unique, modèles de campagne, émojis

- **Date** : 2026-12-23
- **Contexte** : Demande du propriétaire : « un beau mail pro CSS/HTML en accord avec la charte » pour TOUS les e-mails automatiques, des modèles réutilisables dans l'admin (header/footer automatiques), et pouvoir ajouter images et émojis.
- **Décision retenue** :
  1. **Gabarit unique** `backend/utils/emailLayout.js` (tableaux + styles inline, compatible clients mail) : fond #06040B, wordmark DECKLAB, barre néon dégradée violet→magenta, carte #0D0917 bordée, bouton violet arrondi, baseline + zone de pied (désinscription). Appliqué à TOUS les e-mails automatiques (vérification, mot de passe, alerte connexion, relances J-7/J-1, expiration) ET au gabarit de campagne frontend (aperçu identique).
  2. **E-mail de bienvenue newsletter redessiné** (liste des contenus + bouton) — correction au passage d'une balise cassée dans la version EN ; pied de désinscription inséré proprement avant `</body>`.
  3. **4 modèles de campagne** dans l'admin (Annonce, Nouveautés du mois, Promo/code, Événement) : corps prérempli à personnaliser — header/footer TOUJOURS automatiques ; confirmation avant remplacement d'un contenu en cours.
  4. **Palette d'émojis** dans l'éditeur (28 émojis, insertion au curseur) ; images déjà disponibles par URL ; zone d'édition passée aux couleurs du gabarit (vrai WYSIWYG) ; l'éditeur accepte désormais les mises à jour externes de contenu (choix d'un modèle) sans faire sauter le curseur.
- **Statut** : Validée

### DEC-068 — DJ Map : style Mapbox Standard 3D, éclairage « dusk »

- **Date** : 2026-12-23
- **Contexte** : Le propriétaire voulait la vraie 3D Mapbox, pas une extrusion maison : « map 3D base en dusk pour le lighting, couleur la plus proche de la charte, utilise bien la puissance de Mapbox ».
- **Décision retenue** : passage au style **Mapbox Standard** (`mapbox://styles/mapbox/standard`) — bâtiments 3D volumétriques natifs, monuments 3D, éclairage dynamique — avec `lightPreset: "dusk"` (crépuscule : ciel violet, lampadaires allumés — le rendu le plus proche de la charte Néon Club). La couche d'extrusion maison (DEC-054) est supprimée ; les couches DeckLab (clusters, points) passent dans le **slot `top`** (au-dessus des bâtiments/POI, sous les étiquettes de villes) avec `circle-emissive-strength: 1` pour rester lumineuses au crépuscule. La bascule « 3D » pilote désormais l'inclinaison + `show3dObjects` du basemap. Recentrage au clic conservé (DEC-054).
- **Statut** : Validée

### DEC-069 — Refonte du profil DJ public

- **Date** : 2026-12-23
- **Contexte** : Retour du propriétaire : « améliore le design du profil public, là c'est pourri ».
- **Décision retenue** : écran dédié (DjProfile.scss) remplaçant l'assemblage de styles empruntés — **hero immersif** pleine largeur teinté par la couleur d'accent du DJ (bannière personnalisée en fond pour les plans payants — DEC-056), grand avatar bordé lumineux, nom + badge PRO + accroche + localisation + styles ; **rangée de stats réelles** (niveau/XP, badges, cours terminés, membre depuis) ; **2 colonnes** : à gauche bio, mixes en **lecteurs intégrés** (premier ouvert automatiquement) et vidéos, références ; à droite carte « Infos booking » (tarif, dispos, zone, matériel, icônes accentuées) + réseaux sociaux avec icônes + signalement. Boutons d'action dans le hero : Ajouter en ami (IDEA-030) et EPK. Correctif démo : lien de mix de DJ Nova remplacé par un lien d'illustration jouable.
- **Statut** : Validée

### DEC-070 — Livraison du lot IDEA-040 → IDEA-046 (« fait tout ca »)

- **Date** : 2026-12-23
- **Contexte** : Validation globale du propriétaire (« fait tout ca ») sur les propositions IDEA-040 à IDEA-046. Les IDEA-032 à 039 ne sont PAS couvertes par cette validation et restent « À étudier ».
- **Décision retenue** — tout livré sans nouvelle dépendance npm :
  1. **Recherche globale Ctrl+K** (IDEA-040) : palette dans le header (`GlobalSearch`), endpoint unique `GET /api/search` (cours, articles, DJs, établissements, offres + outils côté client), navigation clavier, regroupement par type.
  2. **Onboarding gamifié** (IDEA-041) : `GET /api/gamify/onboarding` — 6 étapes calculées sur les données réelles, badge « bien_arrive » + 50 XP à 100 % (une seule fois) ; checklist affichée sur le profil et la communauté, masquée une fois terminée.
  3. **Agenda du DJ** (IDEA-042) : écran `/calendar` (grille mensuelle maison), candidatures acceptées + offres de ses lieux (pro), saisie des indisponibilités au clic, export iCal `GET /api/gigs/calendar/export.ics` (VCALENDAR généré sans dépendance).
  4. **Crews** (IDEA-043) : modèle + API `/api/crews` (création payante, 1 crew par personne, 10 membres max, demandes acceptées par le fondateur, le départ du fondateur dissout le crew) ; onglet Crews dans la Communauté ; **candidature de groupe** aux offres (case « candidater avec mon crew », le pro voit le crew et ses membres).
  5. **DeckLab Wrapped** (IDEA-044) : `GET /api/gamify/wrapped` (stats annuelles réelles : XP, leçons, dates décrochées, soirées + demandes du public, votes concours, publications + j'aime, amis, série) ; écran `/wrapped` en cartes Néon Club, partage Web Share/presse-papiers. Export image descopé (cartes + texte partagé seulement).
  6. **Marketplace occasion** (IDEA-045) : annonces matériel entre membres (`/market`, 9 catégories, 4 états, 4 photos max, 1 annonce active en gratuit), contact vendeur via la messagerie existante (ouvert à tout compte connecté), marquage vendu, modération/signalements existants. Pas de paiement intégré (mise en relation simple).
  7. **Pack polish** (IDEA-046) : codes de secours 2FA (8 codes à usage unique, acceptés au login) ; code-splitting React.lazy de toutes les routes ; favoris + récents des outils (localStorage) ; reprise Academy + notes par leçon ; « Discuter » ouvre directement la conversation ; jauge de complétion du profil ; exports CSV admin (utilisateurs/abonnés/paiements) + mini-graphiques SVG (inscriptions/revenus 8 semaines) ; recherches d'offres sauvegardées avec alerte (5 max).
- **Descopé honnêtement** (à revalider si souhaité) : messages d'erreur backend bilingues (~300 messages), presets d'outils côté serveur, export PDF de candidature, dispos datées publiques sur le profil, export image du Wrapped.
- **Statut** : Validée

### DEC-071 — Refonte « vendeuse » de l'accueil + essai gratuit unique par e-mail

- **Date** : 2026-12-23
- **Contexte** : Demande du propriétaire : l'accueil était « trop one-page », il faut « faire rêver » et « donner envie de tester » ; essai de 10 jours avec carte bancaire saisie à l'inscription et débit différé à J+10, un seul essai par e-mail, paiement direct si l'e-mail a déjà servi.
- **Décision retenue** :
  1. **Accueil refondu** : hero émotionnel (« Du bedroom au main stage », halos animés, marquee de styles, CTA essai avec le nombre de jours lu depuis la config serveur), section « trois promesses » (apprendre / jouer / rayonner), vitrine compacte des 7 modules (ordre CLAUDE.md §11 conservé, badge « à venir » maintenu), section essai mise en scène, puis établissements / offres / newsletter / CTA. Aucun chiffre inventé.
  2. **Essai unique PAR E-MAIL, à vie** : registre `TrialEmail` (hachage SHA-256 de l'e-mail normalisé — minuscules, alias « +tag » retiré — jamais l'adresse en clair), alimenté à l'activation ET à la suppression de compte RGPD si l'essai a été consommé. `trialService` centralise config (trial.days — défaut 10, 0 pour désactiver — et trial.plan) et activation.
  3. **Essai à l'inscription** : case pré-cochée via `/register?trial=1` (comptes DJ), intention stockée (`trialRequested`), activation réelle à la **vérification de l'e-mail** ; refus silencieux (compte gratuit) si l'adresse a déjà servi. À l'expiration (J+10), pipeline existant : rappels J-7/J-1, bascule automatique en gratuit, e-mail de retour — l'utilisateur paye pour continuer.
  4. **Débit différé par carte à J+10 : NON livré** — impossible avec MobuPay (liens de paiement à débit immédiat, pas de tokenisation de carte). Nécessite un prestataire avec empreinte de carte (ex. Stripe : `SetupIntent` + `PaymentIntent off_session`). Dépendance à valider par le propriétaire : paquet npm `stripe` (`npm install stripe` backend + clés API). En attendant, l'essai est sans carte et la formulation publique reste honnête (« sans engagement »).
- **Statut** : Validée (point 4 en attente de validation Stripe)

### DEC-072 — Page /pricing dédiée, paiement annuel, devise par localisation, offres personnalisables

- **Date** : 2026-12-23
- **Contexte** : Demandes du propriétaire : accueil avec teaser « à partir de … XPF/mois » + boutons « En savoir plus » / « Découvrir les offres », offres DJ et établissements bien séparées, paiement à l'année avec 1-2 mois offerts sur tous les plans, devise selon la localisation (NC → XPF, Europe → EUR, reste du monde → USD), et depuis l'admin pouvoir mettre des prix différents et créer d'autres plans si besoin.
- **Décision retenue** :
  1. **Page `/pricing` dédiée** : bascule Mensuel/Annuel, sections « Pour les DJs » (#dj) et « Pour les établissements » (#pro), cartes complètes, essai gratuit et code promo déplacés ici. Le lien « Offres » du header, le hero, les e-mails de relance et tous les anciens liens `/#pricing` d'upsell pointent désormais vers `/pricing`.
  2. **Accueil = teaser** : deux blocs séparés DJ / Établissements avec « à partir de … /mois » (prix mini réel de chaque groupe), badge « offre gratuite incluse », mention « X mois offerts à l'année », boutons « En savoir plus » (ancrés) + CTA « Découvrir les offres » + lien texte sous le disclaimer.
  3. **Paiement annuel** : champ `yearlyFreeMonths` par offre (défaut 2, 0-3, configurable en admin) ; prix annuel = mensuel × (12 − n) calculé CÔTÉ SERVEUR ; checkout accepte `billing: "yearly"` ; abonnement prolongé de 365 jours à l'encaissement (30 jours en mensuel) ; champ `billing` tracé sur le paiement.
  4. **Devise d'affichage par localisation** : détection par FUSEAU HORAIRE (aucun appel réseau — Pacific/Noumea → XPF, Europe/* → EUR, sinon USD), sélecteur manuel mémorisé (localStorage), taux indicatif 1 € = 1,08 $ pour l'affichage. Le DÉBIT réel reste en XPF (parité fixe CFP, MobuPay) et chaque carte l'affiche honnêtement (« débité X XPF »).
  5. **Offres personnalisables en admin** : la clé d'offre n'est plus un enum — création d'offres libres (clé, public dj/venue, noms bilingues, tarifs, mois offerts, fonctionnalités), suppression réservée aux offres personnalisées (jamais les 6 de base, jamais avec des abonnés actifs — désactivation sinon), journal admin alimenté.
- **Statut** : Validée

### DEC-073 — Livraison du lot IDEA-047 → 054 (croissance et finitions monétisation)

- **Date** : 2026-12-23
- **Contexte** : Validation du propriétaire (« fait tout IDEA-047 a 054 »).
- **Décision retenue** — livré sans nouvelle dépendance npm :
  1. **Comparatif /pricing** (IDEA-047) : tableau « qui a quoi » par univers (DJ / Établissements), paliers cumulatifs (chaque offre inclut les niveaux moins chers), généré depuis la configuration admin des offres.
  2. **Parrainage** (IDEA-048) : code personnel (DJ-XXXXXX) + lien /register?ref=, parrain fixé à VIE à l'inscription, récompense au PREMIER abonnement payé du filleul (mois offerts : prolongation immédiate si abonné, sinon crédit de jours appliqué au prochain paiement), remise filleul sur son premier paiement (non cumulable promo). Clés admin : referral.months (1), referral.percentOff (10). Panneau Profil (code, lien, filleuls, gains).
  3. **Upgrade au prorata** (IDEA-049) : changement vers une offre plus chère = temps restant déjà payé converti en remise (ligne dédiée sur la facture), nouvelle offre démarrant immédiatement ; downgrade refusé tant que l'offre court (à l'échéance). Essai gratuit exclu du prorata (rien payé).
  4. **Relance paiements abandonnés** (IDEA-050) : lien de paiement d'abonnement resté « pending » plus de 24 h → UN SEUL e-mail (gabarit Néon Club), code promo optionnel (clé abandon.promoCode), fenêtre 7 jours, pas de relance si abonné entre-temps.
  5. **PWA** (IDEA-051) : constat — déjà livrée par DEC-041 (manifest, icônes, service worker, outils hors ligne). Marquée sans objet.
  6. **Erreurs bilingues** (IDEA-052) : le frontend envoie sa langue (en-tête x-lang), le gestionnaire d'erreurs traduit via un dictionnaire (~70 messages les plus visibles + règles à motifs). Couverture partielle ASSUMÉE : messages inconnus restent en français, dictionnaire à enrichir au fil de l'eau.
  7. **Pages villes SEO** (IDEA-053) : /scene (index des villes réelles de la base) et /scene/:pays/:ville (lieux, offres ouvertes, DJs publics de la zone), meta serveur dédiées + entrées sitemap, lien footer. Aucun contenu inventé : uniquement les fiches publiées.
  8. **Reçus + factures** (IDEA-054) : e-mail de reçu automatique à chaque encaissement (gabarit Néon Club, lien facture) ; la facture imprimable/PDF existait (IDEA-023) — enrichie des lignes prorata et remise parrainage, libellé 30 jours/12 mois selon la période.
- **Tests visuels** : un e-mail de chaque gabarit envoyé à l'adresse du propriétaire (demande explicite) + 2 factures de démonstration (FA-2026-09001/09002, sandbox) sur le compte superadmin.
- **Statut** : Validée

### DEC-074 — Livraison du lot IDEA-032 → 039 + facture PDF en pièce jointe

- **Date** : 2026-12-23
- **Contexte** : Validation du propriétaire (« fait les IDEA-032 a 039 et pour les factures ne met pas un lien dans le mail mais une pièce jointe avec un joli PDF ») ; correction d'accroche demandée (« Du bedroom au main stage, ça ne veut rien dire »).
- **Décision retenue** — tout livré sans nouvelle dépendance npm :
  1. **Facture PDF jointe** (IDEA-054 v2) : générateur PDF MAISON (`pdfInvoice.js` — fichier écrit octet par octet, A4, wordmark violet, bandeau néon, tableau, total, mention sandbox, accents/€ en WinAnsi). Jointe au reçu e-mail (plus de lien) ; bouton « Télécharger le PDF » sur la facture web (`GET /api/payments/invoice/:ref/pdf`, propriétaire/admin, libellés FR/EN via x-lang).
  2. **SOS DJ** (IDEA-032) : offres marquées SOS (date proche, remplacement) → notification immédiate (SSE en place) de tous les DJs publics de la ville, tri en tête du booking, badge 🆘, filtre dédié, compteur public « soirées sauvées » (candidatures acceptées sur offres SOS — données réelles). L'acceptation reste la décision du pro (pas d'auto-accept).
  3. **Fiche de soirée co-signée** (IDEA-033) : après la date, le DJ (moments forts, tracklist) et le pro (affluence) confirment chacun — co-signée quand les deux horodatages existent. Section « Dates vérifiées » sur le profil DJ public. Descopé : galerie photos de la fiche et affichage côté fiche établissement.
  4. **Rider intelligent** (IDEA-034) : estimation de compatibilité matériel (taxonomie de mots-clés CDJ/XDJ/DJM/contrôleur/vinyle/logiciels) entre profil DJ (gear) et cabine (djGear), affichée sur le détail d'offre (✅/⚠️ + éléments manquants), annoncée comme estimation.
  5. **Widgets embarquables** (IDEA-035) : pages HTML autonomes servies hors SPA (`/embed/dj/:id` mini-EPK « Book me », `/embed/venue/:id` prochaines offres + postuler), marque DeckLab, snippets iframe à copier (profil pro DJ ; fiche établissement côté pro).
  6. **DJs du mois par ville** (IDEA-036) : podium 🥇🥈🥉 sur les pages villes, score = activité réelle 30 jours (dates acceptées ×50, publications ×5), départagé par XP, jamais influencé par le paiement (DEC-056). Descopé : badge sur le profil, encart newsletter.
  7. **Open decks** (IDEA-037) : offres « scène ouverte » clairement NON rémunérées (budget forcé 0, niveau débutant), badge 🎚, filtre booking, mention explicite sur le détail.
  8. **DeckLab Radio** (IDEA-038) : page /radio — flux des mixes publics (participations concours triées par votes + démos des profils publics), lecteur intégré existant, file d'attente, précédent/suivant/mélanger. Zéro hébergement audio. Descopé : vote 🔥 dédié (les votes concours existent).
  9. **Guide des établissements** (IDEA-039) : page /guide-etablissements — 4 guides éditoriaux bilingues (accueillir un DJ, sonorisation, cadrer une soirée, budget — avec renvoi vers l'open decks plutôt que le « gratuit pour l'exposition »), CTA compte pro + offres. Avertissement « ne remplace pas un conseil juridique ».
  10. **Accroche accueil** corrigée : « Ta carrière de DJ / commence ici. » (EN : "Your DJ career / starts here.") — remplace le franglais « Du bedroom au main stage ».
- **Statut** : Validée

### DEC-075 — Pages « En savoir plus » des modules + Music Library Manager (version web)

- **Date** : 2026-12-23
- **Contexte** : Demandes du propriétaire : « pour chaque section de la home page, un En savoir plus vers une page détaillée très bien designée pour comprendre la puissance de l'outil », puis « ensuite on fait la fonctionnalité Music Library Manager ».
- **Décision retenue** :
  1. **Pages modules `/features/:key`** (7 pages : academy, tools, library, discovery, setbuilder, map, booking) : un seul écran gabarit très travaillé — hero immersif (orbe-icône lumineuse animée, accent par module violet/magenta/cyan, accroche + intro + puces), « Ce que ça change pour toi » (3 bénéfices), « Comment ça marche » (3 étapes), « Dans le détail » (la liste de fonctionnalités des offres, source admin unique), CTA final + renvoi vers le module suivant. Contenus bilingues FR/EN rédigés pour vendre SANS inventer de chiffres. Les cartes de la vitrine d'accueil pointent désormais vers ces pages (« En savoir plus → »), le module réel restant à un clic. Meta SEO dédiées + entrées sitemap.
  2. **Music Library Manager — version WEB locale** (CLAUDE.md §4.3) à `/library`, réservé DJ Plus / DJ Pro (porte claire + upsell pour les autres) :
     - **100 % local** : lecture du dossier via le navigateur, AUCUN fichier envoyé au serveur (badge explicite).
     - **Passe rapide** (jusqu'à 2 000 fichiers) : tags ID3v2.2/2.3/2.4 + ID3v1 lus par un parseur MAISON (`utils/id3.js`, testé sur tag synthétique), doublons EXACTS par empreinte SHA-256 (512 premiers Ko + taille), doublons probables par nom normalisé, fichiers suspects (< 100 Ko).
     - **Analyse audio optionnelle** (300 fichiers max) : BPM/clé/durée via les analyseurs existants (DEC-051), échecs de décodage = fichiers illisibles.
     - **Tableau de bord** : fichiers/taille/formats, % taggés, groupes de doublons + espace récupérable, fichiers à vérifier. Onglets Fichiers / Doublons / Nettoyage / Rangement.
     - **Exports** : rapport CSV complet, playlist M3U8, **script .bat de renommage** « Artiste - Titre » (DeckLab ne modifie JAMAIS les fichiers lui-même — principe affiché).
     - Le module passe « live » partout (vitrine accueil, page feature, footer) ; l'application desktop (§4.3) reste une étape ultérieure — la version web en est la préfiguration assumée.
  3. **Hors périmètre assumé** : tags FLAC/Vorbis et M4A, renommage direct sur disque (File System Access en écriture), surveillance de dossiers, sauvegarde — pour la future app desktop.
- **Statut** : Validée

### DEC-076 — Pack 2 de cours DJ Academy (5 formations, 40 leçons)

- **Date** : 2026-12-23
- **Contexte** : Demande du propriétaire : « écris pleins de leçons pour la DJ Academy », avec seed immédiat pour visibilité dans l'interface.
- **Décision retenue** : 5 nouvelles formations originales (contenu rédigé pour DeckLab, 8 leçons chacune, 3 questions de QCM corrigées par leçon = 120 questions), publiées via `npm run academy:seed:pack2` (même principe que le pack 1 : jamais d'écrasement, l'admin prime) :
  1. **« Effets : sublimer ton mix sans le noyer »** (intermédiaire, 109 min) — philosophie d'usage, filtre, echo, reverb, Beat FX rythmiques, coordination avec les EQ, effets par style, routine signature et rattrapages.
  2. **« Préparer sa musique comme un pro »** (débutant, 106 min) — rituel hebdomadaire, digging par labels, structure de bibliothèque et nommage, cue points standardisés A/B/C/D, vérification des beatgrids, playlists par énergie/moment, clé USB redondante, maintenance. Renvois croisés vers le Library Manager et Music Discovery.
  3. **« Stems & Live Remix : mixer par couches »** (avancé, 114 min) — séparation et artefacts, mutes musicaux, transitions par échange de couches, mashups improvisés (règles tempo/Camelot), breaks et montées sur mesure, hiérarchie stems/EQ/effets, préparation de bibliothèque dédiée, séquence signature.
  4. **« Performance pads & finger drumming »** (intermédiaire) — frappe et rebond, indépendance des doigts, cue juggling, boucles et rolls, premiers beats sur samples, intégration en set, routine de performance filmée. Références au métronome des DJ Tools.
  5. **« Vivre du DJing : décrocher des dates et durer »** (débutant) — identité et positionnement, démos, EPK, prospection (terrain, candidatures DeckLab, approche directe), cachets et accords écrits (calculateur de cachet, fiches co-signées), excellence du jour J, résidences et hygiène de carrière. Avertissement : les points légaux/fiscaux sont informatifs, à préciser selon le pays.
- Les cours s'intègrent à l'écosystème existant (2 premières leçons offertes, QCM serveur à 70 %, certificats) et citent les modules DeckLab pertinents sans publicité intrusive.
- **Statut** : Validée

### DEC-077 — Recentrage des DJ Tools face à Rekordbox/Serato : retraits, fusions, repositionnements, ponts

- **Date** : 2026-12-30
- **Contexte** : Analyse produit demandée par le propriétaire : plusieurs outils DeckLab refont, en moins bien dans un navigateur, ce que Rekordbox 7 et Serato DJ Pro font nativement à l'import (analyse BPM/clé, stems temps réel, playlists intelligentes, auto-gain). Validation du propriétaire : « oui fait tout ça ».
- **Décision retenue** :
  1. **Retrait** de la Normalisation (`/tools/normalize`) — redondante avec l'auto-gain des logiciels et contre-productive (modifier l'audio d'un fichier casse beatgrids et cue points déjà posés). Redirection vers `/tools`.
  2. **Fusion** de Détection de BPM, Détection de clé et Génération de playlists dans l'Analyseur de bibliothèque (`/tools/library`), qui fait déjà l'analyse par lot — les 3 anciennes URLs redirigent vers lui ; écrans et clés de traduction supprimés.
  3. **Repositionnement** (textes uniquement) : Séparation de stems vendue pour la préparation de mashups/edits/acapellas (et non la performance, couverte en natif par RB7/Serato) ; Découpe de samples orientée préparation de pads/finger drumming ; sous-titre du hub Tools : « en complément de votre logiciel DJ, pas en remplacement ».
  4. **Pont Analyseur → AI Set Builder** : bouton « Construire un set avec ces titres » dans l'Analyseur (`/tools/library`) et le Library Manager (`/library`) — les titres analysés (BPM + clé) pré-remplissent le Set Builder via `location.state`.
  5. **Export Rekordbox XML** depuis le Library Manager : format `DJ_PLAYLISTS` (COLLECTION + playlist « DeckLab », Tonality convertie depuis Camelot, Location `file://localhost/` construite avec un champ « dossier parent » saisi par l'utilisateur — le navigateur ne connaissant que les chemins relatifs). Positionnement : alimenter Rekordbox plutôt que le concurrencer (créneau Lexicon).
- **Alternatives envisagées** : suppression sèche des 4 outils sans redirections (rejeté : liens morts, perte SEO) ; conservation en l'état (rejeté : crédibilité face aux DJs équipés) ; export Serato crates (reporté à l'app desktop, §4.3 — format binaire propriétaire).
- **Statut** : Validée

### DEC-078 — Module Ressources (bibliothèque de liens réservée aux abonnés)

- **Date** : 2026-12-30
- **Contexte** : Demande du propriétaire : un module où les admins publient des ressources (liens) avec badges, classées par thèmes (tuto Rekordbox, tuto scratch, sites de musique/mashups…), où les utilisateurs proposent des ressources publiées seulement après validation admin, réservé aux comptes payants. Quatre arbitrages posés en questions et tranchés par le propriétaire.
- **Décision retenue** :
  1. **Accès** : tout abonnement actif (academy, dj_plus, dj_pro) + staff (middleware `requirePaid`). Les **propositions** sont réservées aux mêmes comptes (max 5 en attente par utilisateur, anti-spam).
  2. **Modèles** : `ResourceLinkModel` (titre, url, description, thème, badges, statut pending/approved/rejected, proposedBy/moderatedBy, compteur de clics, unicité d'URL sur les publiées) et `ResourceTagModel` (kind theme|badge, noms FR/EN, slug, couleur, ordre) — **distincts de `ResourceModel`** (annuaire Music Discovery, qui reste gratuit et séparé).
  3. **API** `/api/resources` : liste filtrable (thème, badge, recherche, tri récents/populaires, pagination), meta, proposition, mes propositions, clic ; admin : CRUD, modération approve/reject avec motif (notification à l'auteur), CRUD thèmes/badges (thème utilisé = suppression bloquée ; badge supprimé = retiré des ressources). Tout est journalisé (AdminLog) ; les admins sont notifiés des nouvelles propositions.
  4. **Frontend** : `/resources` (portes connexion/abonnement, chips thèmes, badges colorés filtrants, recherche, tri, cartes avec domaine, pagination, formulaire de proposition, suivi « Mes propositions » avec motif de refus) ; `/admin/resources` (modération + CRUD + onglet Thèmes & badges) ; entrée sidebar admin et lien footer.
  5. **Seed** `npm run resources:seed` : 9 thèmes et 7 badges de départ (upsert, n'écrase jamais).
- **Alternatives envisagées** : fusion dans Music Discovery (rejetée par le propriétaire — Discovery reste l'annuaire gratuit de téléchargements) ; étiquettes libres (rejetée — badges prédéfinis pour la cohérence) ; propositions ouvertes aux comptes gratuits (rejetée).
- **Statut** : Validée

### DEC-079 — Blog en mode « média DeckLab » (articles de presse partageables)

- **Date** : 2026-12-30
- **Contexte** : Demande du propriétaire : le blog devient le média de DeckLab — articles façon presse, partageables sur Facebook/X/etc., accessible gratuitement, porte d'entrée marketing de la plateforme.
- **Décision retenue** :
  1. **ShareBar** réutilisable (Facebook, X, WhatsApp, LinkedIn, Telegram, copie du lien, partage natif mobile) — zéro dépendance, URLs d'intention officielles.
  2. **Article façon presse** : chapo (extrait mis en avant), signature « Par X · date · N min de lecture », partage en tête et en fin d'article, bloc « À lire aussi » (3 articles de la même catégorie), encart d'inscription pour les visiteurs non connectés (porte d'entrée).
  3. **Liste du blog** : « À la une » — premier article en vedette pleine largeur (page 1, sans filtre).
  4. **SEO partage** : `og:type article` sur les pages article (les balises OG titre/description/image et twitter:card existaient déjà — DEC-062).
  5. Le blog **reste gratuit** (aucun changement d'accès).
  6. **Maquette « journal d'actu »** (itération propriétaire « comme un vrai journal ») : manchette datée à filets doubles, barre de rubriques façon presse, une + colonne de brèves, « Le reste de l'édition » en colonnes à filets, lettrine sur le premier paragraphe des articles.
  7. **Mise en page riche dans le Markdown** (sans HTML brut, XSS impossible) : `![video](lien YouTube/Vimeo)` → lecteur intégré (youtube-nocookie) ; `![légende|left]`, `|right`, `|center` → images flottées avec texte autour et légende de presse.
  8. **Règle éditoriale** (propriétaire) : les techniques de mix ne vont PAS dans le blog — elles vivent dans la DJ Academy (le cours « Stems & Live Remix » couvre déjà le sujet). Le blog = actus, portraits, business, culture, guides.
  9. **9 vrais articles de lancement seedés** (`npm run blog:seed`, upsert par slug, FR + EN) dont 3 d'actualité sourcés sur le web le 2026-12-30 : portrait d'Elfigo (prodige de 15 ans, faits vérifiés sur elfigo.eu + presse, 2 vidéos YouTube réelles intégrées), le clash John Summit / Charli xcx aux nominations des Grammys 2027, et le message de Noël de Solomun sur l'IA (« Christmas in Bed 2026 »).
- **Alternatives envisagées** : SDK de partage tiers (rejeté — URLs d'intention suffisent, zéro dépendance ni tracking) ; compteurs de partages (reporté — nécessite des APIs tierces) ; HTML brut dans le Markdown pour la mise en page (rejeté — rehype-raw rouvrirait le risque XSS, la syntaxe d'extension d'images suffit).
- **Statut** : Validée

### DEC-080 — Administration v2 : file « À traiter », badges sidebar, verrou de rôle, durcissement

- **Date** : 2026-12-30
- **Contexte** : Demande du propriétaire : « il faut considérablement améliorer la partie administration qui est la colonne vertébrale de DeckLab ». L'audit du jour avait relevé deux failles admin : les modérateurs accèdent à tous les écrans /admin/* par URL directe, et la liste utilisateurs renvoie les documents bruts (sessions/jti vivants, hashes de tokens).
- **Décision retenue** :
  1. **File « À traiter »** : helper backend partagé `getPendingBlock()` (signalements, revendications, propositions de ressources, liens morts — signalés ou détectés par le cron, fiches établissements non publiées) ; bandeau en tête du dashboard avec cartes alerte cliquables, ou « ✅ tout est à jour ».
  2. **Badges temps réel sur la sidebar** : endpoint léger `GET /api/admin/pending` pollé toutes les 60 s par AdminLayout — compteurs magenta sur Signalements, Revendications, Ressources, Établissements.
  3. **Verrou de rôle au niveau des routes** : AdminLayout redirige un modérateur hors de toute URL /admin/* non marquée `mod: true` (correction de l'audit M3 — la restriction n'existait que dans la sidebar).
  4. **Durcissement** : la liste admin des utilisateurs exclut désormais sessions, tokens de vérification/reset, recherches sauvegardées, disponibilités, gamify et préférences (correction de l'audit #16) + `.lean()`.
- **Alternatives envisagées** : badge count par WebSocket/SSE (rejeté — un poll 60 s suffit largement pour un back-office) ; page « À traiter » dédiée (reporté — le bandeau dashboard + badges couvrent le besoin tant que le volume reste maîtrisé).
- **Statut** : Validée

### DEC-081 — Promo Studio : cadrage validé du copilote IA marketing & communication (IDEA-056)

- **Date** : 2026-12-30
- **Contexte** : Demande du propriétaire (« sans coder ») : une feature réservée aux admins et au plan DJ le plus cher — l'IA aide le DJ-producteur à solliciter médias/labels, et un second volet construit un plan de com réseaux avec suivi des followers en base (historique, progression, prédictions). Cadrage complet rédigé en IDEA-056 ; quatre arbitrages posés en questions et tranchés par le propriétaire.
- **Décision retenue** :
  1. **Nom** : « Promo Studio ».
  2. **Accès** : DJ Pro + admin/superadmin uniquement ; teaser verrouillé 🔒 visible des autres plans.
  3. **Envoi** : préparation seule par défaut — l'IA génère pitch/communiqué/relance, l'utilisateur envoie depuis sa propre boîte (mailto pré-rempli). Jamais d'envoi massif par DeckLab.
     **Option « SMTP personnel » (ajout propriétaire)** : le DJ peut configurer son propre e-mail + SMTP (hôte, port, identifiant, mot de passe d'application) pour envoyer en un clic depuis Promo Studio TOUT EN partant de sa propre boîte — l'e-mail reflète le DJ, pas DeckLab. Exigences : mot de passe chiffré au repos (AES, clé serveur en variable d'env), jamais renvoyé au client, bouton « tester la connexion », plafond quotidien d'envois anti-abus, journal des envois, nodemailer existant réutilisé avec transport par utilisateur.
  4. **Followers phase 1** : saisie manuelle assistée (rappel hebdomadaire, formulaire multi-réseaux) + relevé automatique via l'API YouTube Data ; Instagram/TikTok en phase ultérieure via APIs officielles ; scraping proscrit (CLAUDE.md §5.2).
  5. Architecture et phasage A/B/C tels que détaillés en IDEA-056 (modèles Promo*/Social*, /api/promo, crédits IA configurables, /promo à 3 onglets, annuaire de cibles en admin — contacts pro publics, droit de retrait).
- **Alternatives envisagées** : envoi par DeckLab (rejeté — spam/RGPD/délivrabilité) ; attendre les APIs Meta/TikTok avant de livrer (rejeté — des mois de validation pour rien en phase 1) ; ouverture aux établissements Premium (rejetée — dilution de l'exclusivité DJ Pro).
- **Statut** : Validée (cadrage). Le développement de la phase A démarrera sur ordre explicite du propriétaire.

### DEC-082 — « Mon espace », Santé système, recherche admin, push web et lot qualité

- **Date** : 2026-12-30
- **Contexte** : Six propositions d'amélioration présentées au propriétaire et toutes validées (« fait tout ça et je lance en parallèle le install web push ! ») ; le propriétaire installe lui-même la dépendance `web-push` (CLAUDE.md §3).
- **Décision retenue** :
  1. **« Mon espace » (/dashboard)** : tableau de bord personnel de l'utilisateur connecté — prochaines dates confirmées, candidatures en attente, crédits IA, reprise de formation Academy, état Promo Studio (relances dues) et activation des notifications push. Un seul endpoint agrégé `GET /api/users/me/overview`. La connexion redirige désormais vers /dashboard (au lieu de /profile) et le burger affiche « Mon espace » pour les connectés.
  2. **Santé système (/admin/health)** : ping MongoDB, uptime/mémoire/Node, présence (booléens, jamais les valeurs) des secrets d'environnement, horodatage des balayages planifiés (liens, Promo). Poll 30 s. + script `npm run db:backup` (dump JSON par collection dans backups/, gitignoré).
  3. **Recherche globale admin** : champ en tête de sidebar (≥ 2 caractères) → `GET /api/admin/search` (users, articles, fiches, ressources — 5 par type, regex échappée), résultats groupés cliquables. Masquée aux modérateurs.
  4. **Bannière 2FA admin** : bandeau d'avertissement dans tout le back-office tant que le compte admin n'a pas activé la double authentification, avec lien vers le profil.
  5. **Lot qualité (reliquat d'audit)** : pagination réelle de la liste admin des paiements (50/page, contrat ancien conservé sans `?page`), piège à focus + restitution du focus de la palette de recherche (a11y), exports CSV **streamés** par curseur Mongoose (mémoire plate sur gros volumes).
  6. **Infrastructure push web** : import dynamique défensif de `web-push` (no-op tant que la dépendance ou les clés VAPID manquent), modèle PushSubscription, abonnements via /api/notifications/push/*, envoi branché dans notify()/notifyBulk(), gestionnaires push dans le service worker, `npm run push:keys` pour générer les clés VAPID.
- **Alternatives envisagées** : widget de monitoring tiers (rejeté — un écran maison suffit et n'expose rien à l'extérieur) ; recherche admin full-text Mongo (reporté — regex sur 4 collections suffit au volume actuel) ; 2FA obligatoire pour les admins (reporté — bannière incitative d'abord, obligation à étudier avant l'ouverture publique).
- **Statut** : Validée

### DEC-083 — Campagnes sponsorisées, co-gestion des fiches, préférences push, sauvegarde automatique et checklist de production

- **Date** : 2026-12-30
- **Contexte** : Quatre axes proposés après la livraison de DEC-082, tous validés (« oui fait tout ca ») : monétisation des établissements (§8, la plus grosse brique du cahier des charges restante), préparation à la mise en ligne, préférences de notifications maintenant que le push fonctionne, et multi-établissements (§7).
- **Décision retenue** :
  1. **Campagnes sponsorisées (§8)** : un pro achète la mise en avant de SA fiche pour 7/14/30 jours via MobuPay (nouveau type de paiement "sponsor", activation idempotente à l'encaissement comme les abonnements, facture PDF). La fiche apparaît en tête des résultats de la carte avec un badge « Sponsorisé » explicite et un liseré doré. Stats impressions (apparitions dans les résultats) et clics (ouvertures de fiche). Tarif configurable : Setting `sponsor.pricePerDayEur` (défaut 2 €/jour). Une seule campagne en cours par fiche. Admin : écran /admin/sponsor (vue d'ensemble, revenus, annulation motivée et journalisée). RÈGLES ABSOLUES (§8) : toute mise en avant est badgée, et le paiement n'influence JAMAIS avis, note ou vérification.
  2. **Co-gestion des fiches (§7)** : `venue.managers[]` (5 max) — le propriétaire (créateur/revendicateur) invite d'autres comptes pro par e-mail ; un co-gestionnaire modifie la fiche et la sponsorise mais n'invite pas à son tour ; il peut se retirer lui-même. UI « 🤝 Équipe » dans l'espace pro.
  3. **Préférences push par catégorie** : `user.pushPrefs` {booking, messages, community, promo, system} — seul le push natif est filtré, l'in-app reste intégral. Réglages dans le centre de notifications (« ⚙ Préférences push »).
  4. **Sauvegarde automatique** : backupService partagé avec le script manuel — balayage quotidien si `BACKUP_ENABLED=true` (rotation `BACKUP_KEEP`, défaut 7), état visible sur /admin/health.
  5. **Checklist de production** : docs/PRODUCTION.md — env, HTTPS/proxy, SPF/DKIM/DMARC, sauvegardes hors machine + test de restauration, comptes démo, 2FA admins, vendeur légal, monitoring, parcours de paiement réel.
- **Alternatives envisagées** : placement sponsorisé dans les actualités et promotion d'offres (§8 — reporté, la carte/recherche d'abord) ; rôles granulaire par co-gestionnaire (reporté — binaire suffit à ce stade) ; préférences par canal e-mail unifiées (reporté — emailPrefs existant conservé tel quel).
- **Statut** : Validée

### DEC-084 — DJ Equipment, Mashup Finder et placements sponsorisés actualités/offres

- **Date** : 2026-12-30
- **Contexte** : Inventaire contre le cahier des charges après DEC-083 : deux modules entiers jamais construits (§4.7 DJ Equipment, §4.5 Mashup Finder — pourtant promis dans l'offre DJ Pro) et les placements sponsorisés restants (§8). Le droit de réponse des établissements (§5.7), également proposé, s'est avéré DÉJÀ implémenté de bout en bout (venueReply + formulaire) — aucun code nécessaire. Validation propriétaire : « fait tout ca ! ».
- **Décision retenue** :
  1. **DJ Equipment (§4.7)** : base publique du matériel (7 catégories du cadrage), fiches avec specs « libellé : valeur », description markdown, prix indicatif NON contractuel, niveau conseillé, liens UNIQUEMENT officiels (page produit, documentation constructeur) ; catalogue /equipment avec filtres (catégorie, marque, recherche) ; fiches /equipment/:slug avec suggestions même catégorie ; CRUD admin complet (/admin/equipment) ; seed de 14 références réelles aux specs publiques vérifiables (`npm run equipment:seed`, upsert par slug). Chaque fiche est une page SEO ; fondation de l'affiliation matériel (§9, ultérieure).
  2. **Mashup Finder (§4.5)** : réservé DJ Pro/admin (gate dédié, teaser verrouillé 🔒 pour les autres plans — cohérence avec la promesse commerciale de /pricing) ; l'IA évalue les paires acapella×instrumental PARMI les morceaux fournis (liste fermée, garde-fou anti-invention comme le Set Builder) : score /10, transposition chiffrée, alignement BPM, plan de construction (montée vocale, drop) ; coût 2 crédits (clé `mashup`), remboursés en cas d'échec technique ; écran /mashup pré-remplissable par l'analyseur de bibliothèque (location.state).
  3. **Placements sponsorisés suite (§8)** : `campaign.placement` ∈ {map, news, gig} — « news » : jusqu'à 3 encarts badgés « Sponsorisé » en une du blog (liseré doré, lien vers la fiche sur la carte, endpoint public dédié) ; « gig » : une offre OUVERTE de la fiche promue en tête de la liste booking avec badge ; une campagne en cours par fiche ET par emplacement ; impressions/clics comptés par emplacement ; choix de l'emplacement (et de l'offre) au checkout pro ; colonne Emplacement côté pro et admin. Règles §8 inchangées : badge systématique, zéro influence sur avis/note/vérification.
- **Alternatives envisagées** : avis communautaires sur le matériel (reporté — modération à cadrer) ; prix dynamiques par marchand/affiliation (reporté — §9 ultérieur) ; analyse audio réelle des acapellas pour le Mashup Finder (reporté — nécessite la chaîne Python/FFmpeg §2) ; tarif distinct par emplacement sponsorisé (reporté — clé unique sponsor.pricePerDayEur en v1).
- **Statut** : Validée

### DEC-085 — Visibilité du module Equipment (SEO serveur + vitrine homepage) et modération admin des offres

- **Date** : 2026-12-30
- **Contexte** : Suite directe de DEC-084 (« passe a la suite ») : le module DJ Equipment venait d'être construit mais restait invisible (ni SEO serveur, ni vitrine homepage — alors que l'argument du module est précisément le trafic SEO), et l'audit PHASE 3 a révélé que la modération des offres de prestations existait côté backend SANS AUCUNE interface admin.
- **Décision retenue** :
  1. **SEO serveur** : meta statiques /equipment et /resources, meta dynamiques par fiche /equipment/:slug (og:image = photo de la fiche), sitemap enrichi des fiches publiées, FEATURE_META equipment.
  2. **Vitrine** : 8e carte module sur la homepage + page /features/equipment complète (bénéfices, étapes, checklist) — l'ordre §11 des 7 premières cartes est inchangé, Equipment s'ajoute en 8e.
  3. **Admin Offres** : écran /admin/gigs (filtres par statut, fermeture via nouveau PUT /api/admin/gigs/:id/close journalisé, suppression avec candidatures) + entrée sidebar — comble l'item « Offres de prestations » de la PHASE 3.
- **Alternatives envisagées** : prerendering complet type SSR (rejeté — l'injection de meta dans index.html suffit aux robots, pas de Next.js sans autorisation §2) ; pagination de l'écran admin offres (reporté — limite 200 + filtre couvrent le volume actuel).
- **Statut** : Validée

### DEC-086 — Mix Analyzer fréquentiel, avis communautaires matériel, sonde de la chaîne audio

- **Date** : 2026-12-30
- **Contexte** : Trois axes validés (« ok fait tout ca ! »). L'inventaire a montré que le Mix Analyzer couvrait déjà BPM/énergie/écrêtage/LUFS (§4.8) SAUF l'analyse fréquentielle, et que la chaîne Python existait déjà (Demucs via venv pour les stems) — la sonde de santé remplace donc un chantier d'infrastructure devenu inutile.
- **Décision retenue** :
  1. **Analyse fréquentielle (§4.8)** : 3 bandes calculées localement par filtres un pôle sur le rendu mono (basses <150 Hz, médiums 150–2 kHz, aigus >2 kHz), pourcentage d'énergie par segment + balance globale ; affichage en barres dans le Mix Analyzer avec verdict (basses envahissantes >65 %, aigus agressifs >40 %, équilibré) ; les mesures alimentent le prompt du rapport IA (qui doit maintenant analyser la balance).
  2. **Avis communautaires matériel** : EquipmentReview (note 1-5, commentaire ≥20 caractères, badge « Propriétaire » déclaratif, un avis par utilisateur et par machine, mise à jour = republication), agrégats ratingStats sur la fiche, note moyenne en étoiles sur la page ; l'auteur supprime le sien, l'admin retire avec motif journalisé ; anti-abus 10 avis/24 h. Les retraits admin NE suppriment PAS (statut removed, traçable).
  3. **Sonde chaîne audio** : audioToolsService (spawn défensif, cache 10 min) vérifie le venv Python/Demucs et FFmpeg → section « Chaîne audio locale » sur /admin/health.
- **Alternatives envisagées** : FFT complète par segment (rejeté — 3 filtres un pôle suffisent pour un verdict de balance et restent instantanés sur 2 h de mix) ; analyse serveur FFmpeg ebur128 (reporté — l'estimation locale LUFS suffit, zéro upload) ; avis matériel réservés aux abonnés (rejeté — l'avis communautaire nourrit le SEO des fiches, gate = connexion simple).
- **Statut** : Validée

### DEC-087 — Devis PDF du DJ, tableau de bord pro, défis & programmes Academy, revenus admin

- **Date** : 2026-12-30
- **Contexte** : Quatre axes proposés après l'itération du calculateur de cachet, tous validés (« ok fait tout ca ::!! »).
- **Décision retenue** :
  1. **Devis PDF (§6)** : depuis le calculateur de cachet, un connecté génère un devis PDF à SON nom d'artiste (le DJ est l'émetteur, pas DeckLab) — lignes du calcul, HT/taxe/TTC, client, prestation, mention légale libre (SIRET/RIDET), conditions, validité 30 jours, numérotation PERSONNELLE atomique (user.quoteCounter → DEVIS-AAAA-0001). Moteur PDF maison mutualisé (Content/assemblePdf extraits de pdfInvoice). Pied : « Ceci n'est pas une facture ».
  2. **Tableau de bord pro (/pro, §7)** : agrégation de TOUTES les fiches du compte (créées, revendiquées, co-gérées) — candidatures en attente (avec les 5 dernières), avis publiés SANS réponse (relance du droit de réponse §5.7), vues 30 j cumulées, offres ouvertes, campagnes actives avec stats. Lien « Tableau de bord » en tête des liens pro du burger.
  3. **Academy (§4.1)** : défi d'entraînement HEBDO — 26 exercices concrets rédigés (FR/EN) cyclés par semaine ISO, participation « je l'ai relevé » (+10 XP, 1×/semaine, compteur communautaire) ; programme d'entraînement personnalisé 4 semaines par l'IA (niveau, objectifs, h/semaine, matériel → séances minutées avec étapes mesurables + livrable final), 2 crédits, écran /academy/training.
  4. **Revenus admin (/admin/revenue)** : 12 mois d'encaissements réels empilés par source (abonnements/crédits/campagnes), MRR approché (actifs × tarif mensuel courant), conversion essai→payant, liste des abonnements expirant sous 7 jours (suivi manuel, les relances auto existant déjà).
- **Alternatives envisagées** : devis stocké en base avec suivi des statuts (reporté — le PDF téléchargé suffit en v1, le compteur garantit déjà l'unicité) ; défis gérés en admin (rejeté — 26 défis éditoriaux cyclés, zéro maintenance) ; MRR exact par factures (rejeté — l'approximation actifs×tarif est honnête et lisible, l'exactitude viendra avec la compta).
- **Statut** : Validée

## Points explicitement NON décidés à ce jour

Pour mémoire, afin de ne pas présenter des propositions comme des décisions :

- Le nom « DeckLab » est provisoire (CLAUDE.md §1).
- Le système de paiement sécurisé des prestations est une étude ultérieure, non une décision (CLAUDE.md §6).
- Le contenu de la PHASE 4 (premiers modules métier) sera défini ensemble après validation des trois premières phases (CLAUDE.md §11).
- La liste exacte des dépendances npm sera validée au moment de l'initialisation (DEC-004).
