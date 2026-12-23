# DECKLAB — CHANGELOG

Historique chronologique des modifications du projet, de la plus récente à la plus ancienne.

## Règles

- Une entrée par intervention.
- Ne consigner que des travaux réellement effectués et vérifiés — aucun avancement inventé.
- Renseigner pour chaque intervention : date, phase concernée, fonctionnalités ajoutées, modifications, corrections, fichiers concernés, tests réalisés, problèmes restants.

## Modèle d'entrée

```markdown
## AAAA-MM-JJ — Titre de l'intervention

- **Phase concernée** : …
- **Fonctionnalités ajoutées** : …
- **Modifications** : …
- **Corrections** : …
- **Fichiers concernés** : …
- **Tests réalisés** : …
- **Problèmes restant à résoudre** : …
```

---

## 2026-12-23 — Refonte de l'administration : éditeur de newsletter visuel, dashboard global, navigation groupée (DEC-052)

- **Phase concernée** : PHASE 3/4 (back-office — demande du propriétaire : une admin utilisable sans savoir coder).
- **Fonctionnalités ajoutées** :
  - **Éditeur de newsletter VISUEL** (zéro dépendance) : barre d'outils complète (titre, gras, italique, souligné, couleur DeckLab, listes, alignements, lien, image, **bouton d'action**, séparateur, annuler/rétablir), zone d'édition type traitement de texte au rendu e-mail fidèle (fond clair), **aperçu en direct** dans le gabarit DeckLab (tableau HTML compatible clients mail, logo, pied de page). Correction du piège contentEditable (curseur stable).
  - **« M'envoyer un test »** avant envoi réel (à l'adresse de l'admin, préfixe [TEST]) + confirmation d'envoi.
  - **Historique des campagnes** (modèle Campaign : destinataires, envoyés, statut, auteur, progression mise à jour pendant l'envoi) ; écran Newsletter en 3 onglets (Campagne / Historique / Abonnés).
  - **Dashboard global** : 10 indicateurs réels de toute la plateforme (comptes, établissements/vérifiés, formations, offres + candidatures en attente, avis, signalements — alerte jaune si > 0 —, abonnés, soirées Live, paiements encaissés + total XPF/7 jours), cartes cliquables vers les sections, comptes par rôle conservés.
  - **Navigation admin groupée** : Pilotage / Contenu / Communauté / Business / Système avec intertitres en desktop (défilement horizontal mobile conservé, filtre modérateur intact).
- **Fichiers concernés** : backend : models/CampaignModel.js (créé), controllers/{admin,newsletter}Controller.js, routes/adminRoutes.js. Frontend : components/Admin/RichEmailEditor.{jsx,scss} (créés), screens/admin/{AdminNewsletterScreen,AdminDashboardScreen}.jsx (réécrits), components/Admin/AdminLayout.{jsx,scss}, locales FR/EN.
- **Tests réalisés** : build CRA compilé ; **test interactif en navigateur** : saisie dans l'éditeur, bascule aperçu (gabarit e-mail rendu avec le texte saisi), dashboard affichant les chiffres réels (6 comptes, 9 établissements, 9 formations, 1 paiement 2 385 XPF…), navigation groupée rendue ; correctif de casse Windows (`admin/` → `Admin/`) appliqué après détection par le serveur de dev.
- **Problèmes restant à résoudre** : brouillons de campagne non sauvegardés (perdus si l'onglet se ferme avant envoi) ; insertion d'images par URL uniquement (pas d'upload dédié newsletter).

## 2026-12-23 — Pack « croissance » : 8 fonctionnalités d'acquisition et de rétention (DEC-044 → DEC-051)

- **Phase concernée** : PHASE 4 (IDEA-013 à 020 validées en bloc par le propriétaire).
- **Fonctionnalités ajoutées** :
  - **Live Requests (DEC-044)** : le public rejoint une soirée par code court/lien (`/p/CODE`, page hors layout, SANS compte), propose des titres et vote (jeton par appareil, doublon = vote, polling 5 s) ; côté DJ `/party` : code géant, partage natif, pause des demandes, joué/rejeté, file triée par votes. Anti-abus IP + plafond de file. TTL 24 h.
  - **Mode cabine (DEC-045)** : `/booth` plein écran — minuteur, file Live Requests traitable, notes locales, Wake Lock.
  - **Matching offres ↔ DJs (DEC-046)** : à la publication d'une offre, notification + e-mail aux 50 DJs au meilleur score (styles/zone/expérience, seuil 25, opt-out profil) ; bouton « DJs suggérés » avec raisons côté pro.
  - **Coach IA (DEC-047)** : chat `/coach` (1 crédit/message) nourri de la progression Academy réelle et du profil ; anti-invention, périmètre DJing.
  - **Gamification (DEC-048)** : XP sur événements réels, 6 niveaux, 8 badges, séries de jours, défi de la semaine (Paramètres `challenge.week`), panneau profil, stats publiques réelles sur le profil DJ.
  - **EPK (DEC-049)** : press kit public imprimable `/epk/:id` (bio, styles, stats DeckLab, démos) + « Améliorer ma bio avec l'IA » (1 crédit).
  - **Concours de mix mensuel (DEC-050)** : `/contest` (thème, participation par lien, vote communautaire, palmarès), écran admin Concours, +XP, lien footer.
  - **Analyseur de bibliothèque (DEC-051)** : `/tools/library` — un dossier entier analysé en local (BPM, clé, pic, durée, doublons), tableau triable, export CSV, annulable.
  - Le hub Outils passe à 22 cartes (Live Requests, Mode cabine, Analyseur) ; nouveaux coûts de crédits : coach 1, bio 1.
- **Fichiers concernés** : backend : models {Party,PartyRequest,Contest,ContestEntry,ContestVote} + User (gamify, emailPrefs.gigAlerts) + Progress ; services {matching,coach,gamify,bio} ; controllers {party,contest} + booking/ai/academy/user hooks ; routes {party,gamify,contest} + gig/ai/admin ; server.js. Frontend : écrans {party×3, contest, epk, CoachScreen, LibraryTool} + styles ; composants {GigMatchesPanel, GamifyPanel} ; AdminContestsScreen ; slices {party,booking,ai,academy,apiSlice} ; ProfileScreen (alertes offres, bio IA, EPK, gamify) ; ToolsScreen/Footer/index.js ; locales FR/EN.
- **Tests réalisés** : syntaxe backend validée (18 fichiers) ; builds CRA compilés ; smoke tests API (party 404 code inconnu + 401 création sans session, contests/current null, gamify/me 401) ; vérification visuelle en navigateur : page publique soirée (hors layout, marque DeckLab), page concours, footer avec lien concours.
- **Problèmes restant à résoudre** : QR code image sur l'écran hôte — dépendance à installer par le propriétaire : `qrcode.react` (utilité : afficher le QR du lien public ; commande : `npm install qrcode.react --prefix frontend`), le code affiché + lien partageable couvrent l'usage en attendant ; premier concours à créer dans l'admin ; défi de la semaine à renseigner (Paramètres `challenge.week`) ; test Coach IA/bio avec la clé Claude en conditions réelles.

## 2026-12-23 — Correctif : menu burger mobile invisible (passait sous le contenu)

- **Phase concernée** : PHASE 1 (header) — bug signalé par le propriétaire.
- **Corrections** :
  - Le panneau de navigation mobile était en `position: fixed` à l'intérieur du header, qui porte un `backdrop-filter` : cette propriété fait du header le bloc englobant de ses descendants `fixed` → le panneau était écrasé dans la barre de 68 px (hauteur nulle) et semblait passer « sous » le contenu. Corrigé en ancrant le panneau en **`position: absolute; top: 100%`** sous la barre, hauteur `calc(100dvh - 68px)` avec défilement interne — il hérite du z-index du header (100) et couvre le contenu de façon fiable.
  - Bandeau cookies abaissé de z-index 1000 → 95 pour que le menu mobile ouvert passe devant.
- **Fichiers concernés** : frontend : components/layout/Header/Header.scss, components/common/CookieNotice/CookieNotice.scss.
- **Tests réalisés** : règles CSS compilées vérifiées dans le navigateur (base mobile + reset ≥ 1024 px) ; à confirmer visuellement sur mobile par le propriétaire.
- **Problèmes restant à résoudre** : aucun connu.

## 2026-12-23 — Lot « application complète » : monétisation v2, Mix Analyzer, stats pro, PWA, newsletter, légal (DEC-037 → DEC-043)

- **Phase concernée** : PHASE 4 (6 chantiers validés en bloc par le propriétaire).
- **Fonctionnalités ajoutées** :
  - **Monétisation v2 (DEC-037)** : offre « Academy » créée (prix à fixer dans l'admin) ; palier gratuit Academy = 2 premières leçons de chaque cours, le reste réservé aux abonnés Academy/DJ Plus/DJ Pro (verrouillage serveur sur lecture, QCM et validation ; droits acquis conservés pour les cours entamés) ; **crédits IA** (inclus mensuels par offre 10/20/60/200 + packs achetés permanents 50/150/400, coûts par action configurables : Set Builder 1, stems 5, rapport mix 2), débit avant traitement, remboursement auto sur échec, journal CreditTransaction, achat de packs via MobuPay (Payment type credits), panneau Crédits dans le profil + bandeau solde/coût sur les outils, anciens plafonds journaliers supprimés. Scripts `credits:setup` (exécuté).
  - **Finitions Academy (DEC-038)** : 8 covers SVG originales posées + « Ce que tu sauras faire » rédigés pour les 9 cours (`academy:finitions`, exécuté).
  - **Mix Analyzer v1 (DEC-039)** : `/mix-analyzer` (connectés) — analyse 100 % locale des mixes longs (BPM/segment + principal + stabilité, courbe d'énergie, LUFS approché, pic, écrêtage ; rendu mono 11 kHz économe en mémoire) ; **rapport d'amélioration personnalisé par Claude** à partir des métriques seules (2 crédits), avec points forts/problèmes/exercices et note technique /10. Carte ajoutée au hub Outils, lien footer actif.
  - **Stats établissements (DEC-040)** : vues quotidiennes des fiches publiques comptées (upsert non bloquant) ; panneau « Stats » dans Mes établissements : vues 30 jours (graphique), offres ouvertes, candidatures, avis/fiabilité paiement.
  - **PWA (DEC-041)** : manifest complet, icônes 192/512 + favicon générés (waveform violette originale), service worker (navigation réseau-d'abord + repli hors-ligne, cache des assets, jamais /api ni fichiers privés), enregistrement en production uniquement.
  - **Newsletter + cycle de vie (DEC-042)** : inscription publique (footer, sans compte, 5/h/IP), bienvenue + désinscription par jeton dans chaque e-mail, admin Newsletter (liste, recherche, désinscription, **campagnes** HTML envoyées en arrière-plan throttlé) ; **relances de progression Academy** (inactif 7 j, max 1/3 semaines, 40/passage, scheduler 12 h) avec opt-out dans le profil.
  - **Légal + cookies (DEC-043)** : mentions légales, CGU, CGV — modèles sérieux avec [À COMPLÉTER], éditables dans Paramètres (`legal:seed` exécuté), pages `/legal/:doc`, liens footer ; bandeau cookies informatif à la première visite (cookies essentiels uniquement).
- **Fichiers concernés** : backend : models/{CreditTransaction,NewsletterSubscriber,VenueDailyStat}Model.js, services/{credit,mixReport,lifecycle}Service.js, controllers/newsletterController.js, routes/{credit,newsletter}Routes.js, data/legalTemplates.js, scripts/{applyCreditsSetup,applyAcademyFinitions,seedLegal}.js (créés) ; User/Plan/Payment/StemJob/Progress models, payment/academy/ai/stem/venue/user controllers, ai/stem/venue/admin/config routes, server.js, data/plans.js, package.json (modifiés). Frontend : slices/{credits,newsletter}ApiSlice.js, components/credits/*, components/pro/VenueStats*, components/common/CookieNotice/*, screens/ai/MixAnalyzer*, screens/legal/LegalScreen.jsx, screens/admin/AdminNewsletterScreen.jsx (créés) ; public/{manifest.json,sw.js,icônes}, index.html, index.js, App.js, Footer, ProfileScreen, ProVenuesScreen, ToolsScreen, CourseScreen, LessonScreen, AcademyScreen (badges), apiSlice, ai/stems/venues/config slices, locales FR/EN (modifiés). uploads/academy/covers/*.svg (8 créés).
- **Tests réalisés** : builds CRA successifs compilés sans erreur ; `credits:setup`, `academy:finitions`, `legal:seed` exécutés (idempotents) ; paywall Academy vérifié en visiteur (leçon 3 premiumLocked, fullAccess false) ; /api/credits/me protégé (401) ; /api/config/legal/cgu servi ; inscription newsletter réelle testée (e-mail de bienvenue reçu par le propriétaire) ; icônes PWA vérifiées visuellement.
- **Problèmes restant à résoudre** : prix des offres et des packs à fixer dans l'admin (aucun affiché tant que priceMonthly est vide) ; documents légaux à compléter ([À COMPLÉTER]) et à faire valider juridiquement ; paiement d'un pack de crédits à tester de bout en bout en sandbox MobuPay ; rapport IA Mix Analyzer à tester avec un vrai mix ; double opt-in newsletter à réévaluer avec le volume.

## 2026-12-23 — Refonte de l'Academy : catalogue immersif, fiche cours hero + timeline (DEC-035)

- **Phase concernée** : PHASE 4 (DJ Academy — refonte UX inspirée de digitalpainting.school, adaptée à la charte Néon Club).
- **Fonctionnalités ajoutées** :
  - **Catalogue `/academy` refondu** : bandeau de statistiques RÉELLES calculées en base (9 formations, 59 leçons, 16 h, 177 questions), bloc « Ton parcours » en 4 étapes numérotées, filtres de niveau en cartes-radio avec icônes, **cartes de cours immersives** (cover en fond + dégradé, aperçu des 3 premières leçons numérotées + « +X autres », badges honnêtes : Gratuit / Leçon 1 en accès libre / X questions de QCM / Mis à jour {date}, progression personnelle, CTA contextuel), grille 2 colonnes desktop.
  - **Fiche cours refondue** : hero immersif pleine largeur (cover + voile dégradé), pills (niveau, leçons, durée, QCM, mise à jour), CTA, **programme en timeline verticale** (pastilles numérotées / validées ✓ / verrouillées 🔒 reliées par un filet), aside sticky avec **« Ce que tu sauras faire »** (nouveau champ `outcomes`) et encart « Comment ça marche ».
  - **Lecteur de leçon** : barre de progression du cours en tête + **sommaire latéral sticky** (desktop, ≥1024 px) avec état de chaque leçon et navigation directe.
  - **Backend** : `GET /api/academy/stats/public` (agrégation réelle), champ `outcomes` (10 max) sur CourseModel + édition admin (une ligne par acquis), catalogue enrichi (quizCount, hasQuiz) — le contenu des QCM ne transite toujours jamais par les endpoints publics (vérifié).
  - IDEA-008 consignée (avis sur les formations — non repris volontairement : pas de faux signaux).
- **Fichiers concernés** : backend : models/CourseModel.js (outcomes), controllers/academyController.js (getCourses enrichi, getAcademyStats, outcomes), routes/academyRoutes.js (/stats/public). Frontend : screens/academy/{AcademyScreen,CourseScreen}.jsx (réécrits), LessonScreen.jsx (progression + sommaire), Academy.scss (refonte), screens/admin/AdminCoursesScreen.jsx (champ outcomes), slices/academyApiSlice.js, locales/{fr,en}.json. IDEAS.md (IDEA-008), DECISIONS.md (DEC-035).
- **Tests réalisés** : JSON FR/EN valides ; syntaxe backend OK ; endpoint stats vérifié (chiffres réels) ; catalogue vérifié sans fuite de QCM (title/duration/hasQuiz seulement) ; build CRA compilé ; **vérification visuelle en navigateur** : catalogue (stats, parcours, filtres, cartes avec aperçu programme), fiche cours (hero, timeline avec verrous, encart), leçon (barre de progression, rendu mobile sans sommaire).
- **Problèmes restant à résoudre** : champ « Ce que tu sauras faire » vide sur les cours existants (section masquée) — à remplir dans l'admin ; covers d'illustration manquantes sur les 7 nouveaux cours (cartes en dégradé seul).

## 2026-12-23 — Pack de 7 cours DJ publiés dans l'Academy (DEC-036)

- **Phase concernée** : PHASE 4 (DJ Academy — contenu).
- **Fonctionnalités ajoutées** :
  - **7 cours originaux rédigés et publiés** (43 leçons, 129 questions de QCM avec explications, ≈ 661 minutes) : Les bases du DJing (7 leçons), Beatmatching à l'oreille (6), Mixer propre : gain/EQ/niveaux (6), Le mix harmonique en pratique (6), Construire un mashup (6, cadre légal inclus), Mixer tous les styles — house/hip-hop/afro/open format (6), Mixer en soirée : lire le public (6, avancé).
  - Inspiration limitée aux THÉMATIQUES du catalogue de référence fourni par le propriétaire (mix multi-genres, mashup, techniques de mix) — **contenu 100 % original**, aucun texte copié.
  - Maillage interne : les leçons renvoient vers les outils DeckLab (roue Camelot, détection de clé/BPM, stems, loudness, minuteur de set, calculateur de cachet, Music Discovery, profils DJ).
  - Seed idempotent `npm run academy:seed:pack` (backend/scripts/seedCoursesPackDj.js) — ne touche jamais un cours existant.
- **Fichiers concernés** : backend/data/{coursBasesDjing,coursBeatmatching,coursMixerPropre,coursMixHarmonique,coursMashup,coursMixerTousStyles,coursMixerEnSoiree}.js (créés), backend/scripts/seedCoursesPackDj.js (créé), package.json (script academy:seed:pack).
- **Tests réalisés** : syntaxe validée ; seed exécuté (7 créés) ; API publique vérifiée — 9 cours publiés au catalogue, verrouillage séquentiel intact (leçon 1 libre, leçon 2 verrouillée pour un visiteur), **aucune fuite des réponses de QCM** (catalogue : titre+durée seulement ; fiche : question+options seulement).
- **Problèmes restant à résoudre** : contenus à relire/retoucher par le propriétaire via l'admin Formations ; traductions EN des cours à prévoir ; la refonte visuelle de l'Academy (DEC-035 proposée) reste en attente de validation.

## 2026-12-23 — Avis professionnels & suivi de paiement (DEC-034)

- **Phase concernée** : PHASE 4 (module Avis professionnels — CLAUDE.md §5.5-5.7).
- **Fonctionnalités ajoutées** :
  - **Avis des DJs sur les établissements** (fiche carte) : note globale /5, 11 critères optionnels (accueil, engagements, matériel, sonorisation, organisation, sécurité, communication, conditions, contrat, cachet, délais), commentaire 30-2000 caractères, date de prestation. Un avis par DJ et par établissement (index unique), modifiable (historique 10 instantanés), supprimable ; auto-avis bloqué.
  - **Suivi de paiement** : 6 statuts (conforme/retard/partiel/dû/litige/non renseigné), délai convenu, date effective — aucun montant stocké. **Justificatif confidentiel** optionnel (image/PDF privé, 403 en accès direct, visible admin uniquement).
  - **Vérification** : badge « Prestation vérifiée » automatique via candidature acceptée (Booking) sur une offre de l'établissement.
  - **Agrégats sur la fiche** : moyenne, nombre d'avis, **% de paiements conformes** ; moyennes par critère (à partir de 2 notes) ; badge note dans l'en-tête du panneau.
  - **Droit de réponse** du pro revendicataire (une réponse par avis, modifiable) + notifications (pro : nouvel avis ; DJ : réponse).
  - **Modération** : signalement d'avis (cible « review »), écran admin Avis (recherche, retrait motivé journalisé, rétablissement), interrupteur global `reviews.enabled` dans Paramètres.
  - Anti-abus : 5 dépôts/24 h/utilisateur, charte dans le formulaire, mention de transparence (« aucun établissement ne peut payer pour supprimer un avis »).
- **Fichiers concernés** : backend : models/ReviewModel.js, services/reviewService.js, controllers/reviewController.js, routes/reviewRoutes.js (créés) ; models/{VenueModel,ReportModel}.js, middleware/uploadMiddleware.js, routes/adminRoutes.js, server.js (modifiés). Frontend : components/reviews/{Stars,VenueReviews}.jsx + Reviews.scss, slices/reviewsApiSlice.js, screens/admin/AdminReviewsScreen.jsx (créés) ; VenuePanel.jsx, AdminLayout.jsx, apiSlice.js, index.js, locales/{fr,en}.json (modifiés).
- **Tests réalisés** : test de bout en bout réel — avis créé en base sur un établissement de démo, agrégats recalculés (moyenne 4, paiements conformes 100 %), endpoint public 200 (justificatif jamais exposé), doublon refusé par l'index unique, **puis avis de test supprimé** (aucun faux avis persistant) ; routes smoke-testées (404 fiche inconnue, 403 accès direct justificatifs) ; build CRA OK ; JSON FR/EN valides.
- **Problèmes restant à résoudre** : conformité juridique à étudier avant ouverture publique (interrupteur `reviews.enabled` prêt) ; détection automatique des avis suspects (v2) ; consultation du justificatif depuis l'admin (chemin affiché, lecture directe serveur à ajouter si besoin).

## 2026-12-23 — Minuteur de set : plein écran + centièmes

- **Phase concernée** : PHASE 4 (DJ Tools — DEC-033, amélioration demandée par le propriétaire).
- **Fonctionnalités ajoutées** :
  - **Mode plein écran** (API Fullscreen) sur le minuteur de set : compteur géant centré sur fond noir (jusqu'à ~18 rem), barre de progression élargie, réglages et astuce masqués — seuls restent le compteur et les contrôles. Bouton Plein écran / Quitter, sortie par Échap gérée (état synchronisé via fullscreenchange).
  - **Centièmes de seconde** affichés en retrait du compteur (taille réduite, couleur atténuée), décompte désormais rafraîchi par requestAnimationFrame (fluide) au lieu d'un tick 250 ms.
- **Fichiers concernés** : frontend : screens/tools/SetTimerTool.jsx (réécrit), screens/tools/Tools.scss (bloc .dl-settimer, :fullscreen), locales/{fr,en}.json (fullscreen, exitFullscreen, astuce Échap).
- **Tests réalisés** : build CRA compilé sans erreur ; JSON FR/EN valides.
- **Problèmes restant à résoudre** : l'API Fullscreen exige un geste utilisateur (comportement normal des navigateurs) ; sur iOS Safari le plein écran d'un élément n'est pas disponible (le bouton échoue silencieusement).

## 2026-12-23 — Sept nouveaux DJ Tools livrés (IDEA-001 à 007, DEC-033)

- **Phase concernée** : PHASE 4 (DJ Tools — DEC-033).
- **Fonctionnalités ajoutées** (toutes 100 % locales au navigateur, aucune dépendance nouvelle) :
  - **Détection de BPM** `/tools/bpm-detect` : passe-bas 150 Hz, pics d'énergie, histogramme d'intervalles replié 85-170 BPM, candidats alternatifs avec poids, avertissement moitié/double.
  - **Détection de clé** `/tools/key-detect` : chromagramme (FFT radix-2 maison, fenêtre de Hann 8192, 55-1760 Hz) corrélé aux profils de Krumhansl-Schmuckler → Camelot + Open Key + 2 alternatives, lien vers la roue Camelot, présentée comme estimation.
  - **Notations de clés** `/tools/keys` : table des 12 paires majeure/relative mineure en Camelot ↔ Open Key ↔ classique (solfège FR), filtre texte.
  - **Tracklist horodatée** `/tools/tracklist` : « Artiste - Titre ; mm:ss » → horodatages cumulés prêts pour Mixcloud/SoundCloud/YouTube, lignes invalides signalées, copie presse-papiers + export .txt.
  - **Minuteur de set** `/tools/settimer` : presets 30/60/90/120 min + durée libre, gros affichage mono, alertes bips + flash (mi-set si ≥ 20 min, 10 min, 5 min, fin), passage magenta sous 5 min, Wake Lock (écran maintenu allumé), pause/reprise/reset.
  - **Analyse de loudness** `/tools/loudness` : LUFS intégré approché BS.1770 (pondération K via biquads, blocs 400 ms recouvrement 75 %, double gate −70/−10), pic échantillon, PLR, écarts vs cibles club (−7), streaming (−14), broadcast (−23).
  - **Calculateur de cachet** `/tools/fee` : taux horaire, set + préparation, déplacement km, forfait matériel, majorations nuit/férié, 5 devises (EUR/XPF/USD/CHF/CAD via Intl), fourchette −10 %/+15 %, récap copiable, avertissement « indicatif, ni devis ni conseil juridique ».
  - **Hub réorganisé en 4 catégories** : Tempo & rythme (5), Tonalité & harmonie (3), Traitement audio (5), Préparation & métier (6) — 19 cartes.
  - Bibliothèque `utils/analysis.js` créée (FFT, chroma, profils K-S, BS.1770, mapping Camelot/Open Key) — réutilisable pour le Library Manager et le Mix Analyzer.
- **Fichiers concernés** : frontend : utils/analysis.js (créé), screens/tools/{BpmDetectTool,KeyDetectTool,KeysTool,TracklistTool,SetTimerTool,LoudnessTool,FeeTool}.jsx (créés), ToolsScreen.jsx (4 groupes), Tools.scss (tracklist, minuteur), index.js (7 routes publiques), locales/{fr,en}.json. IDEAS.md (7 idées passées « Acceptée »), DECISIONS.md (DEC-033), ROADMAP.md.
- **Tests réalisés** : build CRA compilé sans erreur ; **tests algorithmiques Node** — clics à 128 BPM détectés à 128 (confiance 1,0), accord La mineur détecté 8A avec relative 8B en alternative, conversions Camelot→Open Key exactes (8B→1d, 8A→1m), LUFS d'un sinus −20 dBFS conforme au calcul attendu ; JSON FR/EN valides.
- **Problèmes restant à résoudre** : détections BPM/clé/LUFS = estimations (annoncé dans chaque interface) — à éprouver sur de vrais morceaux ; Wake Lock non disponible sur tous les navigateurs (dégradation silencieuse).

## 2026-12-23 — Redesign du hub DJ Tools + 7 idées d'outils consignées

- **Phase concernée** : PHASE 4 (DJ Tools — DEC-032).
- **Fonctionnalités ajoutées** :
  - **Hub `/tools` redessiné** : outils regroupés en 3 catégories (Tempo & tonalité, Traitement audio, Préparation de set) avec intertitres mono + filet dégradé et compteur ; **cartes enrichies** — pastille d'icône en dégradé violet, titre Audiowide/description hiérarchisés, badges « 100 % local » / « IA serveur » / « Connexion requise », flèche et halo révélés au survol, focus-visible accessible ; carte passerelle vers l'AI Set Builder. Mobile-first 1→2→3→4 colonnes.
  - **7 idées de nouveaux outils consignées dans IDEAS.md** (IDEA-001 à IDEA-007, statut « À étudier ») : détection auto de BPM, détection de clé Camelot, convertisseur de notations de clés, générateur de tracklist horodatée, minuteur de set, analyse LUFS, calculateur de cachet.
- **Modifications** : description du hub reformulée (« pour la plupart traités dans votre navigateur » — le badge par carte précise désormais local vs IA serveur).
- **Fichiers concernés** : frontend : screens/tools/ToolsScreen.jsx (réécrit), screens/tools/Tools.scss (bloc hub réécrit), locales/{fr,en}.json (tools.groups, tools.badges, tools.items.setbuilder, tools.desc). IDEAS.md, DECISIONS.md (DEC-032).
- **Tests réalisés** : JSON FR/EN valides ; build CRA de vérification.
- **Problèmes restant à résoudre** : rendu visuel à valider par le propriétaire ; aucune idée IDEA-00x n'est développée sans validation explicite.

## 2026-12-23 — Séparation de stems opérationnelle (Demucs local, DJ Tools complet)

- **Phase concernée** : PHASE 4 (DJ Tools — DEC-031).
- **Fonctionnalités ajoutées** :
  - **Séparation de stems `/tools/stems`** (dernier outil DJ Tools « à venir », désormais livré) : upload d'un morceau (MP3/WAV/FLAC/OGG, 50 Mo max), séparation par **Demucs htdemucs** exécuté localement sur le serveur via le venv Python du projet (`backend/python/venv`), deux modes — **2 stems** (acapella/instrumental) et **4 stems** (voix/batterie/basse/autres) — sortie MP3 192 kbps.
  - **File d'attente stricte** (1 traitement CPU à la fois, plafond de 8 jobs, 503 au-delà), progression temps réel remontée en base (parsing tqdm) et affichée au frontend (polling 4 s), gestion des jobs interrompus par un redémarrage serveur.
  - **Confidentialité** : stems servis uniquement via `/api/stems/:id/files/:stem` après contrôle du propriétaire (`/uploads/stems` bloqué en statique, 403) ; fichier source supprimé après traitement ; **rétention 24 h** avec purge automatique horaire ; suppression manuelle possible.
  - **Quota v1** : 3 séparations / jour / utilisateur (express-rate-limit par userId, même pattern que l'AI Set Builder) — remplacé à terme par les quotas par offre (§9).
  - Frontend : page outil complète (zone de dépôt, choix du mode, suivi de progression, pré-écoute `<audio>` par stem, téléchargement nommé « titre - stem.mp3 », historique « Mes séparations », suppression), réservée aux connectés (PrivateRoute). Carte stems du hub passée de « à venir » à disponible. Traductions FR/EN.
- **Fichiers concernés** : backend : models/StemJobModel.js (créé), services/stemService.js (créé), controllers/stemController.js (créé), routes/stemRoutes.js (créé), middleware/uploadMiddleware.js (uploadStemTrack), server.js (montage /api/stems, blocage statique /uploads/stems, startStemService). Frontend : screens/tools/StemsTool.jsx (créé), slices/stemsApiSlice.js (créé), slices/apiSlice.js (tag StemJobs), screens/tools/ToolsScreen.jsx, screens/tools/Tools.scss, index.js (route privée tools/stems), locales/{fr,en}.json. exemple.env (STEMS_PYTHON/STEMS_MODEL optionnels).
- **Tests réalisés** : installation vérifiée (Python 3.14.3 + demucs 4.1.0 + torch 2.16.0 CPU, wheels PyPI confirmés) ; séparation CLI validée sur un WAV de test (exit 0, stems produits à l'emplacement attendu) ; **test de bout en bout du service réel** : job créé en base → file d'attente → progression 0/50/99 % → terminé, 2 stems MP3 sur disque, fichier source supprimé, expiration posée à +24 h ; backend sain après montage (`/api/health` OK, `/api/stems` → 401 sans session, `/uploads/stems/...` → 403) ; JSON locales et syntaxe backend validés.
- **Problèmes restant à résoudre** : FFmpeg non installé (M4A/AAC refusés pour l'instant — formats limités à MP3/WAV/FLAC/OGG) ; traitement CPU lent (~3-10 min par morceau, annoncé honnêtement dans l'interface) ; le quota express-rate-limit est décompté même si l'upload est invalide (comportement identique à l'AI Set Builder) ; quotas par offre à brancher avec la monétisation.

## 2026-12-22 — Catalogue Academy en liste + cours DDJ-GRV6 (8 chapitres, schéma annoté)

- **Phase concernée** : PHASE 4 (DJ Academy — DEC-030).
- **Fonctionnalités ajoutées** :
  - **Catalogue Academy refondu en liste** (les cards jugées illisibles sont remplacées) : une rangée pleine largeur par cours — badge niveau, nombre de leçons + durée totale, titre, description clampée sur 2 lignes, barre de progression et CTA contextuel (Commencer / Continuer / Revoir). Mobile-first, colonne latérale à partir de lg.
  - **Cours « Prendre en main la DDJ-GRV6 : chaque bouton expliqué aux débutants »** : 8 chapitres progressifs (vue d'ensemble et branchements ; navigation/LOAD ; transport PLAY/CUE/SYNC/SHIFT ; jog wheel ; tempo et calage à l'oreille ; table de mixage TRIM/EQ/CFX/faders/pré-écoute ; pads/boucles/Beat FX ; Groove Circuit + première session complète), 3 QCM par chapitre, 130 min. Données `backend/data/coursDdjGrv6.js`, seed idempotent `npm run academy:seed:grv6`.
  - **Schéma pédagogique SVG original** `/uploads/academy/ddj-grv6-schema.svg` : vue de dessus simplifiée avec 18 pastilles numérotées (jog, transport, pads, modes, boucles, tempo, trim, EQ, CFX, faders, crossfader, pré-écoute, Beat FX, Groove Circuit) + légende — dessin original DeckLab (pas de photo constructeur, droits respectés), renvoi au manuel officiel AlphaTheta pour les fonctions variant selon le logiciel. Styles d'images de leçon ajoutés (.dl-lesson img).
- **Fichiers concernés** : backend/data/coursDdjGrv6.js (créé), backend/scripts/seedCourseDdjGrv6.js (créé), package.json (script academy:seed:grv6), uploads/academy/ddj-grv6-schema.svg (créé), frontend : screens/academy/AcademyScreen.jsx, screens/academy/Academy.scss, locales/{fr,en}.json (academy.start/continue/review). DECISIONS.md (DEC-030).
- **Tests réalisés** : compilation CRA OK ; cours seedé en base (8 leçons, publié) ; catalogue liste vérifié en navigateur (2 cours, progression 38 % sur Enchaînements, CTA contextuels) ; leçon 1 vérifiée : schéma SVG affiché avec ses 18 pastilles, texte renvoyant aux numéros, QCM rendu ; verrouillage séquentiel inchangé.
- **Problèmes restant à résoudre** : contenu des chapitres volontairement prudent sur les fonctions Groove Circuit détaillées (variables selon logiciel/mises à jour — manuel officiel référencé) ; traduction EN des cours à prévoir avec l'i18n des contenus.

## 2026-12-22 — Kit UX « friendly », CAPTCHA Turnstile et schémas de structure Academy

- **Phase concernée** : PHASE 4 (transverse UX/sécurité — DEC-029).
- **Fonctionnalités ajoutées** :
  - **CAPTCHA Cloudflare Turnstile** (invisible pour la quasi-totalité des humains) sur l'inscription et le mot de passe oublié : widget frontend (clé de site servie par GET /api/config), vérification serveur siteverify (middleware `captchaMiddleware.js`), inscription sans jeton refusée en 400. Clés de TEST officielles Cloudflare par défaut — vraies clés `TURNSTILE_SITE_KEY`/`TURNSTILE_SECRET_KEY` à créer avant la prod (exemple.env documenté). Le renvoi de vérification reste sur rate limiting seul (anti-friction).
  - **Kit UX** : système de toasts (`Toaster` + émetteur `toast()`, succès/erreur/info, auto-disparition 4,2 s — câblé sur connexion et sauvegarde du profil) ; loader waveform animé `WaveLoader` remplaçant les « Chargement… » bruts dans 19 écrans ; page 404 dédiée (route *) ; écran d'erreur applicative stylé (`errorElement` React Router, remplace l'écran d'erreur brut) ; remontée en haut de page à chaque navigation ; état actif des liens du header (NavLink) ; transition d'apparition douce des pages (respecte prefers-reduced-motion).
  - **Schémas de structure de morceaux (Academy)** : composant `TrackStructure` (timeline : largeur = mesures, hauteur/couleur = énergie, multi-pistes alignées pour les transitions deck A/deck B, espaceurs) rendu depuis des blocs ```structure dans le markdown des leçons. 3 schémas injectés (anatomie d'un titre club, transition dans le break A/B, swap de build-up) — fichier de données + base via `backend/scripts/updateLessonStructures.js` (idempotent, les éditions admin priment).
- **Corrections** :
  - **Fuite des réponses de QCM** : le catalogue public GET /api/academy renvoyait `lessons.quiz` avec `correctIndex` — désormais exclu (`-lessons.quiz`). Le détail du cours était déjà propre.
  - Imports `WaveLoader` manquants dans 18 écrans après le câblage automatisé (compilation rétablie).
- **Fichiers concernés** : backend : middleware/captchaMiddleware.js (créé), routes/configRoutes.js (créé), routes/userRoutes.js, server.js, controllers/academyController.js, scripts/updateLessonStructures.js (créé), data/coursEnchainements.js, exemple.env. Frontend : components/common/{Toaster,WaveLoader,Turnstile}/ (créés), components/academy/TrackStructure.{jsx,scss} (créés), screens/NotFound/{NotFoundScreen,RouteErrorScreen}.jsx (créés), screens/academy/LessonScreen.jsx, screens/auth/{RegisterScreen,ForgotPasswordScreen,LoginScreen,ProfileScreen}.jsx, slices/{configApiSlice.js créé, apiSlice.js}, components/layout/Header/Header.{jsx,scss}, App.js, index.js, index.scss, locales/{fr,en}.json. DECISIONS.md (DEC-029).
- **Tests réalisés** : compilation CRA OK ; GET /api/config → clé de site ; POST /api/users sans captchaToken → 400 « Validation anti-robot requise » ; widget Turnstile « Succès ! » visible sur /register et bouton réactivé ; schéma structure rendu dans la leçon 2 (vérifié navigateur) ; leçon 4 toujours verrouillée sans validation de la 3 (école intacte) ; catalogue /api/academy sans `quiz` ; page /notifications affichant la notification réelle d'abonnement ; cloche avec badge non-lus dans le header.
- **Problèmes restant à résoudre** : créer les vraies clés Turnstile avant la prod ; étendre les toasts aux autres mutations ; libellé de plan brut (« dj_pro ») dans la notification d'abonnement à humaniser.

## 2026-12-22 — Paiement MobuPay fonctionnel de bout en bout + Discovery v2 (suivi d'artistes), notifications et messagerie pro

- **Phase concernée** : PHASE 4 (modules 6-8 — DEC-027/DEC-028).
- **Fonctionnalités ajoutées** :
  - **Suivi d'artistes (Discovery v2)** : modèle Follow, POST /api/discovery/follow (toggle) + /follows/mine, bouton ⭐ Suivre sur les cartes ressources ; à chaque nouvelle ressource publiée, notification automatique de tous les suiveurs de l'artiste.
  - **Notifications** : modèle Notification + service notify/notifyMany, GET /api/notifications, marquage lu/tout lu, cloche header avec badge non-lus (polling 30 s), page /notifications.
  - **Messagerie professionnelle** : modèles Conversation/Message, démarrage restreint au lien de booking réel (créateur d'offre ↔ candidat), fil + liste (polling), bouton « 💬 Contacter » côté pro sur chaque candidature, page /messages.
  - **Récurrence d'abonnement (v1 locale)** : scheduler 6 h (`subscriptionService.js`) — rappel J-3 par notification (flag `reminded`), expiration automatique (status none) à échéance. La récurrence par prélèvement MobuPay (/subscriptions) reste reportée.
- **Corrections (paiement — désormais vérifié de bout en bout)** :
  - Clé marchande : l'API MobuPay refusait les clés `sk_user_test_` (USER_KEY_GET_ONLY) ; GET /user/merchants a confirmé l'absence de marchand sur le compte initial. Clés marchandes `sk_test_` + `whsec_` du projet frère fournies par le propriétaire (variables MOBUPAY_KEY/MOBUPAY_API_BASE acceptées en plus de MOBUPAY_SECRET_KEY). **Ces clés ayant transité par la conversation, les régénérer avant la production.**
  - `notificationUrl` localhost rejetée par MobuPay (« Adresse publique attendue ») → omise quand privée ; en local la confirmation passe par la **relecture GET /payments/{id}** au polling de /payment/result (activation d'abonnement factorisée `activateSubscription`, webhook conservé pour la prod).
  - Champ de réponse réel `linkUrl` (et non `checkoutUrl`) normalisé ; `paymentId` stocké ; erreurs prestataire en 502/503 explicites.
- **Tests réalisés (sandbox réelle, compte superadmin)** : checkout 200 → page MobuPay (marchand KRYSTO, 2 385 XPF) ; carte « challenge » → FAILED → « Paiement refusé » affiché ; carte « frictionless » → **CAPTURED → « Paiement confirmé ! Votre abonnement est actif 🎉 — jusqu'au 21/01/2027 »** (DJ Pro actif en base + notification créée). Triple module : compilation OK, conversations et notifications vérifiées en navigateur.
- **Fichiers concernés** : backend : models/{Notification,Follow,Conversation,Message}Model.js, services/{notificationService,subscriptionService,mobupayService}.js, controllers/{notification,message,discovery,payment}Controller.js, routes/{notification,message}Routes.js, server.js. Frontend : screens/messages/ (écran + SCSS), screens/notifications/, slices/{messages,notifications,discovery}ApiSlice.js, Header (cloche + messages), ProGigsScreen (Contacter), DiscoveryScreen (Suivre), index.js, locales.
- **Problèmes restant à résoudre** : test du webhook signé en conditions réelles (nécessite PUBLIC_SERVER_URL public/tunnel) ; récurrence par prélèvement automatique MobuPay ; purge de la base de démo avant prod (`npm run demo:destroy`).

## 2026-12-22 — PHASE 4 module 6 : Music Discovery v1 + diagnostic MobuPay définitif

- **Phase concernée** : PHASE 4, module Music Discovery (DEC-028 implicite — demande « avance ») + clôture du diagnostic paiement.
- **Diagnostic MobuPay (tests directs sur leur API avec la clé du propriétaire)** : la clé `sk_user_test_` répond parfaitement en lecture (GET /user/payments → 200) mais `GET /user/merchants` → `{"merchants":[]}` : **le compte MobuPay n'a aucun marchand rattaché** — c'est la cause racine (les clés d'encaissement sk_test_ se créent depuis le tableau de bord d'un marchand). Action côté propriétaire : créer/rattacher un marchand dans le portail MobuPay ; l'intégration fonctionnera alors sans modification.
- **Fonctionnalités ajoutées (Discovery)** :
  - Backend : `ResourceModel` (9 types du cadrage §4.6, artiste, lien officiel https obligatoire, styles, gratuit/payant, brouillon/publié), routes publiques /api/discovery (filtres type + recherche titre/artiste/style, pagination) et admin CRUD journalisé.
  - Frontend : `/discovery` (filtres en pilules par famille, recherche, cartes avec artiste, styles, badge Gratuit, mention « Lien officiel », disclaimer ayants droit) ; admin « Discovery » (formulaire complet avec consigne liens officiels) ; bouton Explorer homepage ; sidebar admin ; locales FR/EN.
- **Fichiers concernés** : 3 backend, 4 frontend, locales, documentation.
- **Tests réalisés** : /api/discovery → 200 (annuaire vide prêt), compile sans erreur. Annuaire volontairement vide : le propriétaire y référencera de vrais liens officiels (aucun lien inventé — DEC-006).
- **Problèmes restant à résoudre** : suivi d'artistes favoris + notifications (itération suivante) ; côté MobuPay, création du marchand par le propriétaire.

## 2026-12-22 — Base de démonstration + paiement en ligne MobuPay (sandbox)

- **Phase concernée** : Transverse (DEC-027) — demandes du propriétaire : base testable partout + paiement MobuPay sandbox (docs : https://app.mobupay.nc/docs, lues et appliquées).
- **Fonctionnalités ajoutées** :
  - **Seeder démo** (`npm run demo:seed` / `demo:destroy`) : 5 comptes (*@demo.decklab.nc / Demo1234!, 3 DJ aux profils remplis et publics, 2 pro), 8 fiches « [DÉMO] » géolocalisées (Paris, Nice, Nouméa ×3, Berlin, Lyon, Monaco) — types variés, vérifiées/non, recrutent/non —, 5 offres ouvertes à venir, 4 candidatures (2 en attente, 1 acceptée, 1 refusée), 1 revendication et 1 signalement en attente pour la modération. Conformité DEC-006 : préfixe [DÉMO] partout, descriptions « données fictives », purge en une commande.
  - **Paiement MobuPay** : `mobupayService` (POST /payments/links, Bearer sk_test_, body order{amount XPF, currency, reference}+redirect/notificationUrl ; conversion EUR→XPF parité 119,332 ; vérification webhook HMAC-SHA256 V2 `{ts}.{corps brut}` avec tolérance 300 s et timingSafeEqual, repli V1), `PaymentModel` (référence unique DL-…, statuts alignés événements), `paymentController` (checkout → checkoutUrl, webhook signé → payment.captured active user.subscription 30 j, status pollable, mine, admin), rawBody capturé dans express.json({verify}) pour la signature, routes /api/payments, user.subscription exposé au profil.
  - **Frontend** : boutons « S'abonner (test) » sur les offres payantes (connectés) → redirection checkoutUrl ; page /payment/result (polling 4 s, statuts, mention sandbox, date de fin d'abonnement) ; « Abonnement actif ✓ » sur l'offre courante.
  - exemple.env : MOBUPAY_SECRET_KEY, MOBUPAY_WEBHOOK_SECRET, PUBLIC_SERVER_URL.
- **Corrections** : statuts HTTP des erreurs prestataire (502/503 au lieu de 500) ; échec de création de lien → paiement marqué failed.
- **Fichiers concernés** : 5 backend, 4 frontend, exemple.env, package.json, locales, documentation.
- **Tests réalisés** :
  - Seeder exécuté : 5+8+5+4+1+1 éléments créés ; carte publique → 9 fiches mondiales (cluster), /api/gigs → 5 offres ; rendu mobile vérifié (burger, carte+liste empilées).
  - Webhook sans signature → 401 ; checkout sans session → 401 ; compile OK.
  - **Checkout réel** : la requête atteint l'API MobuPay qui répond `USER_KEY_GET_ONLY` — l'intégration fonctionne, mais la clé présente dans le .env est une clé `sk_user_*` (lecture seule) : une **clé marchande `sk_test_*`** est nécessaire.
- **Problèmes restant à résoudre** :
  - Propriétaire : créer la clé marchande sandbox `sk_test_` dans le portail MobuPay + récupérer le secret de webhook (GET /api/v1/webhooks/signing-secret) → .env (MOBUPAY_SECRET_KEY, MOBUPAY_WEBHOOK_SECRET).
  - Webhook injoignable en localhost : tester la confirmation via un tunnel (ngrok/cloudflared) en renseignant PUBLIC_SERVER_URL, ou sur l'environnement déployé.
  - Récurrence mensuelle automatique (endpoints /subscriptions MobuPay), factures, application effective des quotas par offre : chantiers suivants.

## 2026-12-22 — PHASE 4 module 5 : DJ Booking v1 + profils utilisateurs enrichis

- **Phase concernée** : PHASE 4, module DJ Booking — cadrage DEC-026.
- **Fonctionnalités ajoutées** :
  - **Profil enrichi** (UserModel.profile) : nom d'artiste, bio, pays/ville/zone d'activité, styles, années d'expérience, matériel maîtrisé, disponibilités, tarif indicatif, réseaux (Instagram/SoundCloud/YouTube/site), mixes démo + vidéos (10 liens max), références, mobilité internationale ; avatar (upload 2 Mo, uploads/avatars) ; **isProfilePublic opt-in** — GET /api/users/dj/:id ne sert que les profils publics (404 sinon, testé).
  - **ProfileScreen réécrit** : en-tête avec avatar cliquable (upload), 3 onglets — Compte, **Profil pro** (formulaire complet), **Mes candidatures** (statuts, retrait).
  - **Booking backend** : GigModel (offre liée à un établissement contrôlé : date, horaire, durée, styles, niveau, budget EUR, matériel/transport/hébergement, open/closed), ApplicationModel (message, cachet proposé, pending/accepted/rejected/withdrawn, une active par offre) ; routes publiques (liste filtrée texte/style/niveau, détail), DJ (candidater — propre offre bloquée, mes candidatures, retrait), pro (créer depuis ses fiches, mes offres + compteur de candidatures, fermer/rouvrir, candidatures avec profils, accepter/refuser), admin (liste, suppression journalisée).
  - **Frontend** : /booking (cartes d'offres, filtres, pagination), /booking/:id (détail + formulaire de candidature avec rappel « complétez votre profil »), /dj/:id (profil public complet avec signalement), espace pro /pro/offres (publication, candidatures dépliables avec lien profil, accepter/refuser), liens header (Booking → /booking ; pro : « Mes offres »), bouton Explorer homepage Booking, locales FR/EN (~80 clés).
- **Modifications** : UserModel, userController/Routes (avatar, profil public, PUT profil étendu), uploadMiddleware (avatars), server.js, adminRoutes (gigs), apiSlice (4 tags), usersApiSlice, index.js (4 routes), Header, homeModules.
- **Corrections** : Aucune.
- **Fichiers concernés** : 6 backend, ~10 frontend, locales, documentation.
- **Tests réalisés** (session réelle, nettoyé après) : offre créée depuis une fiche test (201) → visible publiquement (total 1) → **auto-candidature bloquée (400)** → profil enrichi + public → /dj/:id le sert → repassé privé → **404 (confidentialité)** → offre et fiche supprimées (200). /api/gigs public OK, candidature sans session 401, compile sans erreur, onglets du profil vérifiés à l'écran.
- **Problèmes restant à résoudre** : test du parcours complet à deux comptes (pro publie → DJ candidate → accepter) par le propriétaire ; messagerie/calendrier/contrats/paiement reportés tracés ; après connexion, re-login nécessaire pour voir les nouveaux champs si la session UI date d'avant (localStorage).

## 2026-12-22 — Academy « école en ligne » (QCM à déblocage) + tarifs de lancement

- **Phase concernée** : PHASE 4, DJ Academy itération 2 + monétisation (affichage) — cadrage DEC-025.
- **Fonctionnalités ajoutées** :
  - **QCM par leçon** : schéma quiz (question, 2-6 options, bonne réponse, explication) ; GET cours public remodelé — verrouillage séquentiel (leçon N+1 servie seulement si N validée ; anonymes : leçon 1 seule, contenu des autres non envoyé), **bonnes réponses jamais exposées avant soumission** ; POST quiz protégé avec contrôle d'ordre (403 si saut), correction serveur, **seuil 70 %** → leçon validée + suivante débloquée, correction détaillée renvoyée (bonne réponse + explication par question) ; leçons sans QCM validables d'un clic (refus si un QCM existe) ; middleware optionalAuth.
  - **Contenu** : 24 questions rédigées (3 × 8 leçons) injectées dans le cours Enchaînements (script `npm run school:apply`, données versionnées backend/data/quizEnchainements.js).
  - **Frontend école** : page cours avec verrous 🔒, badges QCM (nb questions), bandeau invitant les visiteurs à créer un compte ; lecteur de leçon avec QCM intégré (radios, soumission, score, feedback vert/rouge + explications, bouton Retenter, déblocage du bouton Suivante à la réussite) ; leçon verrouillée → redirection propre.
  - **Tarifs de lancement (DEC-025)** : champ priceMonthly sur les offres — Free 0 €, DJ Plus 9,99 €, DJ Pro 19,99 €, Établissement 0 €, Établissement Premium 49 €/mois — éditables dans Administration → Abonnements, affichés sur la homepage (« Gratuit » / « X € / mois ») avec la mention « Tarifs de lancement — le paiement en ligne n'est pas encore ouvert ». La mention « tarifs non définis » est retirée de DECISIONS.md.
  - Admin Formations : QCM éditable par leçon (zone JSON repliable), quizzes préservés à l'édition.
- **Modifications** : CourseModel, PlanModel, planController, academyController/Routes, academyApiSlice, CourseScreen, LessonScreen (réécrit), PricingSection (+scss), AdminPlansScreen, AdminCoursesScreen, locales, package.json (school:apply).
- **Corrections** : variable inutilisée CourseScreen (warning ESLint).
- **Tests réalisés** (serveur + session réelle) :
  - Anonyme : leçon 1 servie avec QCM **sans correctIndex**, leçon 2 verrouillée sans contenu ✔
  - Saut leçon 3 → 403 « Validez d'abord la leçon précédente » ✔
  - QCM leçon 1 : [0,0,0] → score 0, échec, explications renvoyées ✔ ; [1,2,1] → 100 %, validé ✔ ; après : leçon 1 ✓, leçon 2 débloquée, leçon 3 verrouillée ✔
  - Visuel : page cours (verrous, badges 3 questions, 13 % – Reprendre), homepage tarifs (Gratuit / 9,99 / 19,99 ★ / Gratuit / 49 € + mention honnête) ✔ ; compile sans avertissement.
- **Problèmes restant à résoudre** : validation par le propriétaire (passer un QCM depuis l'interface) ; paiement en ligne = chantier distinct ; multi-devises plus tard (§12).

## 2026-12-22 — PHASE 4 module 4 : DJ Academy v1 + cours « Enchaînements & phrasé musical »

- **Phase concernée** : PHASE 4, module DJ Academy — cadrage DEC-024 (demande du propriétaire : cours complet sur les enchaînements breaks/drops avec les phrases musicales).
- **Fonctionnalités ajoutées** :
  - Backend : `CourseModel` (cours en leçons ordonnées : titre, durée, contenu Markdown ; niveau, langue, couverture, brouillon/publié), `ProgressModel` (user+course unique, leçons cochées), `academyController` (catalogue public allégé avec filtre niveau, cours complet par slug, progression GET/PUT avec validation d'index, CRUD admin journalisé avec purge des progressions à la suppression), routes `/api/academy` (+ bloc admin), seed versionné `backend/data/coursEnchainements.js` + script `npm run academy:seed` (sans écrasement).
  - Frontend : `academyApiSlice` (9 endpoints), catalogue `/academy` (cartes avec niveau, nb leçons, durée totale, barre de progression pour les connectés, filtres par niveau), page cours (liste numérotée des leçons, coches, bouton Commencer/Reprendre/Revoir pointant la première leçon non terminée), lecteur `/academy/:slug/:index` (Markdown stylé, bouton « Leçon terminée → continuer », navigation précédente/suivante), admin Formations (éditeur complet avec répéteur de leçons), liens (header Academy → /academy, sidebar admin, bouton Explorer homepage), locales FR/EN.
  - **Contenu : cours complet publié** — 8 leçons / 140 min rédigées : (1) temps, mesures, phrases 8/16/32 ; (2) anatomie intro/build-up/drop/break/outro ; (3) règle d'or du phrase matching ; (4) transitions dans les breaks (échange de basses pas à pas, long blend) ; (5) cut, swap de build-up, double drop ; (6) build-ups croisés et montées fabriquées ; (7) loops, echo out, filtres, backspin et sorties de secours ; (8) 7 erreurs classiques + plan d'entraînement 4 semaines. Chaque leçon se conclut par un exercice ; renvois croisés vers les outils DeckLab (roue Camelot, Mesures & Beat FX, routines, Set Builder).
- **Modifications** : server.js, adminRoutes, apiSlice (3 tags), index.js (4 routes), AdminLayout, Header, homeModules (Academy → Explorer), package.json (academy:seed), locales.
- **Corrections** : Aucune. Aucune dépendance nouvelle.
- **Fichiers concernés** : 6 fichiers backend, ~7 frontend, locales, documentation.
- **Tests réalisés** : seed OK (8 leçons, publié) ; GET /api/academy → 1 cours ; cours complet servi par slug ; compile sans erreur ; vérification visuelle : catalogue (carte + progression 0 %), page cours (8 leçons numérotées, bouton Commencer), leçon 4 rendue (étapes, gras, exercice).
- **Problèmes restant à résoudre** : test du suivi de progression par le propriétaire (cocher des leçons) ; validation du module ; vidéos/challenges/programmes personnalisés en itérations suivantes.

## 2026-12-22 — PHASE 4 module 3 : AI Set Builder v1 (premier module IA)

- **Phase concernée** : PHASE 4, module AI Set Builder — cadrage DEC-023 (clé CLAUDE_KEY fournie par le propriétaire).
- **Fonctionnalités ajoutées** :
  - Backend : `aiSetBuilderService` (SDK officiel @anthropic-ai/sdk 1.24, modèle claude-opus-5, prompt expert mix harmonique, sortie JSON parsée, garde-fou anti-invention filtrant tout titre non fourni, gestion du stop_reason refusal), `aiController` (validation stricte : 2-40 morceaux, BPM 40-250, clé Camelot), `aiRoutes` (/api/ai/set-builder, protect + quota 10/jour/utilisateur via rate limiter par id), montage server.js. Clé lue de CLAUDE_KEY, jamais exposée au client.
  - Frontend : `aiApiSlice`, écran `/set-builder` (route protégée) — saisie des morceaux, durée, ambiance, message de patience, affichage : commentaire global, tableau ordonné (énergie en barre dégradée, pourquoi ici, conseil de transition), avertissements de l'IA, export CSV, mention honnête du quota bêta.
  - Honnêteté homepage : les modules DISPONIBLES (DJ Tools, DJ Map, AI Set Builder) perdent leur badge « à venir » et gagnent un bouton « Explorer » (config homeModules.link, ModuleSection conditionnel).
- **Modifications** : server.js, index.js (route), homeModules.js, ModuleSection.jsx, locales (bloc setbuilder).
- **Corrections** : Aucune.
- **Fichiers concernés** : 3 fichiers backend, 3 frontend, package.json (@anthropic-ai/sdk), locales, documentation.
- **Tests réalisés** :
  - POST /api/ai/set-builder sans session → 401 ; compile OK.
  - **Génération réelle avec la clé du propriétaire** (5 morceaux, 60 min, « montée progressive vers le peak time ») → 200 en ~40 s : ordre harmoniquement juste (2B → plateau 12A→12B→11B → 9A au peak), commentaire pertinent, conseils de transition concrets (pitch, EQ, breakdown, nombre de temps). 734 tokens entrée / 3 078 sortie (≈ 0,16 $ la génération au tarif opus-5).
  - Écran /set-builder vérifié visuellement.
- **Problèmes restant à résoudre** :
  - Validation du module par le propriétaire (tester une génération depuis l'écran).
  - Quotas par offre (Free/Plus/Pro) à brancher sur la configuration des abonnements lors de la monétisation.
  - Coût : ~0,15-0,25 $ par génération sur la clé du propriétaire — à surveiller ; passage possible à un modèle moins cher sur sa décision.

## 2026-12-22 — DJ Tools v2 : tous les outils réalisables en navigateur

- **Phase concernée** : PHASE 4, module DJ Tools (complément demandé) — cadrage DEC-022.
- **Fonctionnalités ajoutées** :
  - `utils/audio.js` : décodage de fichier, calcul de pic/dB, encodeur WAV PCM 16 bits (extrait + gain), téléchargement, rendu de waveform canvas — tout en local, aucun envoi serveur.
  - `FilePicker` commun (clic/drag-drop, mention de confidentialité).
  - **Convertisseur** : MP3/OGG/FLAC/M4A… → WAV (infos durée/échantillonnage/canaux ; note : MP3/AAC viendront avec l'audio serveur).
  - **Découpe de samples** : waveform avec sélection surlignée, curseurs + champs début/fin, pré-écoute Web Audio, export WAV du passage.
  - **Normalisation** : pic actuel en dBFS, cible -0,1/-1/-3, gain affiché, export.
  - **Playlists harmoniques** : parsing « titre ; BPM ; clé », lignes invalides signalées, ordonnancement glouton (règles Camelot puis proximité BPM), tableau annoté (=, ±1/rel., +2 ⚡, +7, ✗), export CSV.
  - **Routines** : banque de 20 exercices pédagogiques réels FR/EN (échauffements, transitions, EQ, harmonique, scratch, général, retour au calme), génération niveau/durée/focus, régénération.
  - Hub : 10 outils disponibles ; **stems** reste « à venir » avec explication honnête (IA serveur — CLAUDE.md §2).
  - Gabarit outils élargi à 1320 px (exigence pleine largeur du propriétaire).
  - `CLAUDE_KEY` ajoutée au .env par le propriétaire (clé API Claude) : consignée dans exemple.env et en mémoire projet — servira aux modules IA (Coach IA, AI Set Builder…), côté serveur uniquement.
- **Modifications** : index.js (5 routes), Tools.scss, ToolsScreen, exemple.env.
- **Corrections** : Aucune. Toujours zéro dépendance.
- **Fichiers concernés** : 8 nouveaux fichiers frontend, locales, exemple.env, documentation.
- **Tests réalisés** : compilation sans erreur ; hub vérifié (10 + 1 « à venir ») ; générateur de playlists testé en réel avec l'exemple — ordonnancement correct et annoté (123→126→126→128→128, transitions ±1/rel. et ✗ affichées honnêtement).
- **Problèmes restant à résoudre** : tests par le propriétaire des outils à fichier audio (convertisseur, découpe, normalisation — nécessitent un vrai fichier) ; validation du module complet.

## 2026-12-22 — PHASE 4 module 2 : DJ Tools v1

- **Phase concernée** : PHASE 4, module DJ Tools — cadrage DEC-021 (5 outils, 100 % navigateur).
- **Fonctionnalités ajoutées** :
  - Hub `/tools` : 5 outils disponibles + 6 futurs badgés « à venir » (convertisseur, découpe, normalisation, stems, playlists, routines).
  - **Tap BPM** : clic ou barre espace, moyenne glissante sur 8 intervalles, reset auto après 2,5 s.
  - **Roue Camelot interactive** : SVG 24 tonalités (noms FR/EN), sélection → compatibilités illuminées (même position, ±1, relative A↔B, energy boost +2, quinte +7), légende, lien vers l'article du blog.
  - **Calculateur de pitch** : BPM+% → BPM résultant ; BPM cible → % à appliquer + décalage en demi-tons.
  - **Mesures & Beat FX** : durée temps/mesure/4-8-16-32 mesures, divisions 1/1 à 1/32 avec pointées et triolets en ms.
  - **Métronome** : Web Audio avec planification anticipée (lookahead 25 ms), 4/4-3/4, premier temps accentué (1568/1046 Hz), visualisation des temps, curseur 40-220 BPM.
  - Gabarit commun ToolLayout + Tools.scss (mobile-first, affichages IBM Plex Mono) ; lien header « Outils » → /tools ; locales FR/EN (~60 clés).
- **Modifications** : index.js (6 routes), Header.
- **Corrections** : Aucune. Aucune dépendance ajoutée.
- **Fichiers concernés** : 9 fichiers frontend, locales, documentation.
- **Tests réalisés** : compilation sans erreur ; hub vérifié visuellement (11 cartes) ; roue Camelot testée en interaction réelle — clic 8A → 7A/9A/8B compatibles, 10A energy, 3A quinte, centre « 8A — La m » : conforme aux règles de l'article.
- **Problèmes restant à résoudre** : test par le propriétaire des 4 autres outils (Tap BPM au clavier, pitch, mesures, métronome — le son nécessite une interaction utilisateur) ; validation du module.

## 2026-12-22 — Validation de DJ Map par le propriétaire

- **Phase concernée** : PHASE 4, module DJ Map (validation) — « ok parfait continue ».
- **Modifications** : ROADMAP.md (mention de validation). Prochain module : DJ Tools (plan à valider).

## 2026-12-22 — PHASE 4 module 1 : DJ Map publique

- **Phase concernée** : PHASE 4, module DJ Map — cadrage DEC-020 (panneau latéral, toutes fiches publiées).
- **Fonctionnalités ajoutées** :
  - Backend : routes publiques `/api/venues/public/*` montées avant la garde pro — config (token pk. Mapbox servi au navigateur), fiches publiées dans la bounding box affichée ($geoWithin, champs allégés, limite 300) avec filtres type/style/recrute/vérifiés, fiche détaillée publique (sans createdBy/claimedBy), géocodage public rate-limité (60/15 min).
  - Frontend : écran `/map` — carte Mapbox GL JS style dark-v11, clustering violet (halo), points magenta quand l'établissement recrute, clic cluster → zoom, clic point → panneau ; recherche de ville (vol vers la zone) ; rechargement automatique de la zone affichée (moveend) ; filtres ; liste synchronisée (badges Vérifié/Recrute, clic → vol + panneau) ; `VenuePanel` (fiche complète : photo, description, styles, matériel, sono, capacité, site, contacts, bouton Signaler) avec URL partageable `/map?venue=<id>` ; mobile-first (carte puis liste, panneau en volet bas). Lien header « DJ Map » → `/map`.
- **Modifications** : venueController/venueRoutes (bloc public), venuesApiSlice (4 endpoints), index.js, Header, locales (bloc map).
- **Corrections** : Aucune.
- **Fichiers concernés** : 2 fichiers backend, 5 fichiers frontend, locales, documentation.
- **Tests réalisés** (session réelle) :
  - mapbox-gl installé (plan validé). Config publique → token servi ; carte monde → liste vide (base vide) ; frontend compilé.
  - Fiche « Démo DeckLab — exemple de fiche » créée (clairement étiquetée démonstration, vérifiée, recrute) à Nouméa.
  - Vérification visuelle : carte sombre chargée, liste synchronisée « 1 établissement dans la zone » avec badges, clic liste → panneau complet ouvert, URL partageable.
  - NON testé visuellement : clustering multi-fiches (une seule fiche en base), comportement mobile.
- **Problèmes restant à résoudre** :
  - La fiche de démonstration est à remplacer par de vrais établissements (saisie admin/pro) puis à supprimer.
  - Avant mise en ligne : restreindre les URL autorisées du token Mapbox dans le compte Mapbox (DEC-020).
  - Restes du module tracés dans la ROADMAP (géolocalisation, favoris, sponsorisés, proximité).

## 2026-12-22 — Validation et clôture de la PHASE 3

- **Phase concernée** : PHASE 3 (clôture) — « continue ».
- **Modifications** : ROADMAP.md — itérations 3 et 4 passées « Terminé », mention de clôture. Le back-office couvre : dashboard, utilisateurs (rôles, désactivation), articles/catégories, établissements (géospatial + géocodage Mapbox), revendications, signalements/modération (rôle moderateur actif), abonnements configurables, paramètres, journaux.
- **Fichiers concernés** : ROADMAP.md, CHANGELOG.md.
- **Problèmes restant à résoudre** : PHASE 4 à cadrer ensemble (premier module métier).

## 2026-12-22 — PHASE 3 itération 4 : modération, signalements, abonnements configurables

- **Phase concernée** : PHASE 3, itération 4 (clôture du back-office) — cadrage DEC-019.
- **Fonctionnalités ajoutées** :
  - Backend : `ReportModel` (signalement générique article/établissement/utilisateur, 5 motifs, libellé de cible figé, un seul signalement en attente par utilisateur et par cible), `moderationController` (dépôt par tout connecté avec vérification d'existence de la cible, file, traiter/classer sans suite journalisés), routes `/api/moderation` accessibles au rôle **moderateur** (+ admins) — périmètre strict signalements + revendications ; `/api/reports` (dépôt) ; `PlanModel` + `planController` + seed des **5 offres du cadrage §9** (`npm run plans:seed`, sans écrasement), `/api/plans` public et `/api/admin/plans` (édition bilingue, quotas, activation, mise en avant, journalisée).
  - Frontend : `moderationApiSlice`, `plansApiSlice`, écran admin **Signalements** (file filtrable, traiter/classer), écran admin **Abonnements** (édition des 5 offres), **PricingSection dynamique** (lit /api/plans, bilingue, 5 cartes dont Établissement Premium), `ReportButton` discret sur les articles (connectés), rôle moderateur : accès /admin avec sidebar réduite à Revendications + Signalements (AdminRoute/AdminLayout/Header adaptés), écran Revendications basculé sur /api/moderation.
- **Modifications** : server.js (3 montages), adminRoutes (plans), apiSlice (3 tags), index.js (2 routes), package.json (plans:seed), AdminClaimsScreen, ArticleScreen.
- **Corrections** : Aucune.
- **Fichiers concernés** : 8 fichiers backend, ~10 fichiers frontend, locales, documentation.
- **Tests réalisés** (session superadmin réelle) :
  - Seed : 5 offres créées. GET /api/plans public → 5 offres ; /api/moderation/reports sans session → 401 ; frontend compilé.
  - Parcours signalement : dépôt sur l'article Camelot (201) → doublon refusé (400) → file (1 en attente, bonne cible) → classé sans suite (200, journalisé).
  - Offres : mise à jour admin (200) → lecture publique : Free, DJ Plus, DJ Pro ★, Établissement, Établissement Premium ; homepage vérifiée visuellement (5 cartes dynamiques).
  - NON testé : connexion avec un compte rôle moderateur (aucun n'existe — à créer pour vérifier la sidebar réduite).
- **Problèmes restant à résoudre** :
  - Validation de l'itération 4 par le propriétaire → clôture de la PHASE 3.
  - PHASE 4 à cadrer ensemble (CLAUDE.md §11 : « à définir ensemble après validation des trois premières phases »).

## 2026-12-22 — PHASE 3 itération 3 : établissements, revendications, espace pro

- **Phase concernée** : PHASE 3, itération 3 — cadrage DEC-018 (géocodage Mapbox immédiat, création admins + pros).
- **Fonctionnalités ajoutées** :
  - Backend : `VenueModel` (fiche §5.3 : 14 types du cadrage, GeoJSON Point + index 2dsphere + index texte, photo, contacts, capacité, styles, matériel, sono, recherche active de DJs, statut de vérification, publication, createdBy/claimedBy), `ClaimModel` (revendications, une seule en attente par pro et par fiche), `geocodeService` (API Mapbox côté serveur, token jamais exposé), `uploadMiddleware` étendu (uploads/venues), `venueController` : géocodage, espace pro (mes fiches, création, édition si créateur ou revendication approuvée, recherche, revendication, mes demandes), admin (liste filtrée type/vérification, suppression avec purge des revendications, file des revendications, approbation → transfert de contrôle + rejet automatique des autres demandes en attente). Actions admin journalisées.
  - Frontend : `venuesApiSlice` (12 endpoints), `VenueForm` partagé pro/admin (14 types traduits, bouton « Géocoder l'adresse », lat/lng ajustables, upload photo, champs vérification/publication côté admin), `ProRoute`, espace pro `/pro/etablissements` (mes fiches, création, édition, recherche + revendication avec message, suivi de mes demandes), écrans admin Établissements et Revendications, liens sidebar admin, lien « Mes établissements » dans le header pour les comptes pro, locales FR/EN complètes (14 types traduits).
  - Header : lien « Blog » ajouté à la navigation principale (demande du propriétaire — il n'était qu'au footer).
- **Modifications** : server.js (/api/venues), adminRoutes (venues + claims), apiSlice (4 tags), index.js (routes), AdminLayout, Header.
- **Corrections** : Aucune.
- **Fichiers concernés** : 6 fichiers backend, ~9 fichiers frontend, locales, documentation.
- **Tests réalisés** (session superadmin réelle) :
  - /api/venues/mine sans session → 401 ; frontend compilé sans erreur.
  - Géocodage Mapbox réel : « Promenade Roger Laroque, Nouméa » → (-22.302617, 166.44314) ✔
  - Fiche de test créée (201, GeoJSON Point correct) puis supprimée (200) — base laissée propre ; journal : venue.create, venue.delete.
  - NON testé : parcours revendication complet (nécessite un second compte rôle pro) ; upload photo depuis le sélecteur de fichiers.
- **Problèmes restant à résoudre** :
  - Recherche sensible aux accents (« demonstration » ≠ « démonstration ») — normalisation à prévoir (champ slug normalisé ou collation MongoDB).
  - Test du parcours pro/revendication par le propriétaire (créer un second compte « établissement » pour jouer le scénario complet).
  - Prochaines itérations : modération/signalements, ou carte publique DJ Map.

## 2026-12-22 — Premier contenu éditorial : article « Mix harmonique »

- **Phase concernée** : Contenu (blog) — demande du propriétaire.
- **Fonctionnalités ajoutées** : Aucune (contenu uniquement).
- **Modifications** :
  - Les deux roues du dossier `media/` copiées vers `uploads/blog/` (roue-camelot.png, roue-cle-harmonique.png) et proposées en téléchargement dans l'article.
  - Catégorie « Techniques de mix / Mixing techniques » créée.
  - Article publié : « Mix harmonique : maîtriser la roue de Camelot » (slug mix-harmonique-roue-de-camelot) — pourquoi mixer en harmonie, lecture de la roue (1-12, A mineur/B majeur, relatives), règles d'or (±1, même nombre A↔B, energy boost +2, quinte +7), roue de clé harmonique, mise en pratique, liens de téléchargement des deux PNG. Couverture : roue Camelot.
- **Corrections** : première version publiée sans accents, corrigée aussitôt (PUT) — français propre vérifié à l'écran.
- **Fichiers concernés** : uploads/blog/ (2 images), base de données (1 catégorie, 1 article), CHANGELOG.md.
- **Tests réalisés** : images servies (200), article créé puis mis à jour via l'admin (session réelle), rendu visuel vérifié (couverture, deux roues dans le corps, titres, listes, gras, accents).
- **Problèmes restant à résoudre** : Aucun.

## 2026-12-22 — PHASE 3 itération 2 : blog (admin + pages publiques)

- **Phase concernée** : PHASE 3, itération 2 — cadrage DEC-017 (admin + public, Markdown, upload serveur).
- **Fonctionnalités ajoutées** :
  - Backend : `CategoryModel` (bilingue FR/EN + slug), `ArticleModel` (Markdown, brouillon/publié, publishedAt, langue, vues, index status+date), `uploadMiddleware` (multer → uploads/blog, jpeg/png/webp 5 Mo), `blogController` : routes publiques /api/blog (articles publiés paginés avec filtre catégorie, catégories, lecture par slug avec incrément des vues) et routes admin /api/admin/blog (CRUD articles, upload de couverture, catégories — suppression refusée si utilisée). Toutes les actions admin journalisées.
  - Frontend : `blogApiSlice` (10 endpoints), écrans admin Articles (liste + éditeur Markdown, slug auto, upload, publication) et Catégories, pages publiques /blog (grille, filtre par catégorie, pagination) et /blog/:slug (rendu react-markdown stylé charte), liens admin sidebar, lien Blog réel au footer (badge retiré), ancres footer corrigées (/#...), locales FR/EN.
- **Modifications** : server.js (/api/blog), adminRoutes (bloc blog), apiSlice (3 tags), index.js (4 routes), Footer, AdminLayout (+2 liens, styles formulaires).
- **Corrections** : Aucune.
- **Fichiers concernés** : 6 fichiers backend, ~8 fichiers frontend, locales, documentation.
- **Tests réalisés** (chaîne complète, session superadmin réelle dans Chrome) :
  - Dépendances multer + react-markdown installées. GET /api/blog sans article → 200 liste vide ; POST admin sans session → 401.
  - Parcours testé de bout en bout : création catégorie « Actualités » (201) → article créé en brouillon (201) → brouillon ABSENT de la liste publique → publication (200) → visible publiquement (total 1) → lecture par slug (200, vues = 1).
  - Vérification visuelle : /blog (carte, filtre de catégories) et l'article (Markdown rendu : titres, gras, liste) dans la charte Néon Club.
  - Contenu créé pendant le test : catégorie « Actualités » et article « Bienvenue sur le blog DeckLab » — réels et conservés (modifiables/supprimables depuis l'admin).
- **Problèmes restant à résoudre** :
  - Validation de l'itération 2 par le propriétaire (test de l'éditeur dans l'admin, upload d'image).
  - Édition des catégories (renommage) non incluse — ajout rapide possible si besoin.
  - Itérations suivantes à cadrer : établissements/revendications, modération, abonnements.

## 2026-12-22 — Validation de l'itération 1 de la PHASE 3

- **Phase concernée** : PHASE 3, itération 1 (clôture) — « parfait c'est fonctionnel ».
- **Tests réalisés** : back-office testé par le propriétaire après reconnexion (dashboard, utilisateurs, paramètres, journaux).
- **Modifications** : ROADMAP.md — socle passé « Terminé ».
- **Fichiers concernés** : ROADMAP.md, CHANGELOG.md.
- **Problèmes restant à résoudre** : prochaine itération (blog) à cadrer et valider.

## 2026-12-22 — PHASE 3 itération 1 : socle du back-office

- **Phase concernée** : PHASE 3 (administration), itération 1 — cadrage DEC-016.
- **Fonctionnalités ajoutées** :
  - Premier superadmin : script `backend/scripts/promoteSuperAdmin.js` (+ npm `superadmin:promote`), compte krysto.contact@gmail.com promu avec succès (promotion refusée si compte non vérifié).
  - Backend : `AdminLogModel` (journal : acteur, action, cible, détails — indexé par date), `SettingModel` (paramètres clé/valeur), `adminLogService` (journalisation non bloquante), `adminController` + `adminRoutes` (/api/admin protégé par authorize admin/superadmin) : stats réelles (total, vérifiés, actifs, 7 jours, par rôle), utilisateurs paginés (recherche regex échappée, filtres rôle/vérifié), changement de rôle avec règles DEC-016 (jamais soi-même ; un admin ne touche pas un superadmin ; seul un superadmin attribue admin/superadmin), activation/désactivation, suppression (superadmin seul, jamais un superadmin ni soi-même), paramètres upsert, journaux paginés. Toute action est journalisée.
  - UserModel : champ `isActive` ; connexion refusée (403) si compte désactivé.
  - Frontend : `adminApiSlice` (8 endpoints, tags dédiés), `AdminRoute` (rôles admin/superadmin), `AdminLayout` (sidebar desktop / barre scrollable mobile, charte Néon Club), 4 écrans (`screens/admin/` : Dashboard, Users avec confirmation avant suppression, Settings, Logs), lien « Administration » dans le header pour les rôles admin, routes /admin/*, locales FR/EN (bloc admin).
- **Modifications** : server.js (/api/admin), apiSlice (4 tags), Header (lien admin), index.js (routes), userController (contrôle isActive au login).
- **Corrections** : Aucune.
- **Fichiers concernés** : 7 fichiers backend, ~9 fichiers frontend, package.json, locales, documentation.
- **Tests réalisés** :
  - Promotion superadmin exécutée et confirmée en base.
  - Backend redémarré ; GET /api/admin/stats sans session → 401 (garde vérifiée).
  - Frontend compilé sans erreur.
  - NON testé : l'interface /admin en conditions réelles — nécessite une session superadmin (navigateur du propriétaire).
- **Problèmes restant à résoudre** :
  - ⚠️ Le propriétaire doit se **déconnecter puis se reconnecter** : son profil UI en localStorage date d'avant la promotion et porte encore le rôle « dj » — le lien Administration n'apparaîtra qu'après reconnexion.
  - Test visuel du back-office par le propriétaire, puis validation de l'itération 1.
  - Itérations suivantes à cadrer : blog, établissements, modération, abonnements…

## 2026-12-22 — Validation de la PHASE 2 par le propriétaire

- **Phase concernée** : PHASE 2 (clôture).
- **Tests réalisés** : parcours complet validé par le propriétaire avec sa propre adresse — inscription, réception de l'e-mail (SMTP Hostinger), vérification, connexion, profil. « oui c'est ok et vérifié ».
- **Modifications** : ROADMAP.md — PHASE 2 passée « Terminé » (multi-profils « Reporté »), mention de validation.
- **Fichiers concernés** : ROADMAP.md, CHANGELOG.md.
- **Problèmes restant à résoudre** : création du premier compte superadmin (seed contrôlé) prévue en ouverture de PHASE 3.

## 2026-12-22 — PHASE 2 : authentification complète (backend + frontend)

- **Phase concernée** : PHASE 2 (authentification) — cadrage DEC-015 (SMTP réel, inscription DJ + Établissement, vérification e-mail bloquante).
- **Fonctionnalités ajoutées** :
  - Backend : `UserModel.js` (bcrypt, rôles dj/pro/moderateur/admin/superadmin, jetons hachés sha256 avec expiration 24 h / 1 h, préférence de langue), `generateToken.js` (JWT cookie httpOnly SameSite strict 30 j), `authMiddleware.js` (protect + authorize par rôles), `rateLimiters.js` (10 connexions/15 min, 5 e-mails/h), `sendEmail.js` (nodemailer SMTP Hostinger), `emailTemplates.js` (gabarits FR/EN aux couleurs de la charte), `userController.js` + `userRoutes.js` (inscription — rôles publics seulement, vérification e-mail, renvoi, connexion refusée si non vérifié [code EMAIL_NOT_VERIFIED], déconnexion, profil GET/PUT avec changement de mot de passe contrôlé, mot de passe oublié/réinitialisation avec réponses génériques anti-énumération). Si l'envoi SMTP échoue à l'inscription, le compte est supprimé pour permettre une nouvelle tentative.
  - Frontend : `authSlice` (profil UI en localStorage, JWT jamais exposé), `usersApiSlice` (9 endpoints), `PrivateRoute`, 6 écrans (`screens/auth/` : Register avec choix DJ/Établissement, Login avec renvoi de vérification, VerifyEmail, ForgotPassword, ResetPassword, Profile avec langue et mot de passe) sur gabarit commun `AuthForm.scss`, header avec état connecté (profil + déconnexion), Button étendu (`to` → Link SPA), routes ajoutées, locales FR/EN enrichies (~60 clés auth), CTA homepage basculés vers /register (textes mis à jour : inscriptions ouvertes).
- **Modifications** : server.js (routes /api/users), apiSlice (tag User), store (reducer auth), constants (USERS_URL), Hero/SignupCta (CTA réels).
- **Corrections** : import nommé `{ rateLimit }` (dépréciation express-rate-limit v8).
- **Fichiers concernés** : 8 fichiers backend, ~15 fichiers frontend, locales, documentation.
- **Tests réalisés** :
  - Dépendances bcryptjs/jsonwebtoken/nodemailer/express-rate-limit installées (commande du plan validé, exécutée avec NODE_OPTIONS neutralisé).
  - Backend démarré, MongoDB connecté. Login inexistant → 401 ; inscription avec `role: "admin"` → 400 « Type de compte invalide » ; GET /profile sans session → 401.
  - Frontend : compilation réussie sans avertissement ; /register et /login servis (200) ; écran d'inscription vérifié visuellement dans Chrome (toggle DJ/Établissement, header avec Connexion).
  - NON testé : le parcours complet avec envoi d'e-mail réel (inscription → réception → vérification → connexion → profil) — à faire par le propriétaire avec sa propre adresse.
- **Problèmes restant à résoudre** :
  - Test de bout en bout du parcours e-mail (SMTP Hostinger) par le propriétaire.
  - Multi-profils (P3) et préférences étendues : reportés à plus tard.
  - Création du premier compte superadmin : à prévoir en début de PHASE 3 (seed contrôlé).

## 2026-12-22 — Validation de la PHASE 1 par le propriétaire

- **Phase concernée** : PHASE 1 (clôture) — « ok on passe à la suite ».
- **Modifications** : ROADMAP.md — toutes les fonctionnalités PHASE 1 passées « Terminé », mention de validation ajoutée.
- **Fichiers concernés** : ROADMAP.md, CHANGELOG.md.
- **Problèmes restant à résoudre** : favicon/logo définitifs (reportés, non bloquants) ; prochaine étape = plan PHASE 2 (Authentification) à faire valider avant tout code.

## 2026-12-22 — PHASE 1 : charte graphique validée et développement de la homepage

- **Phase concernée** : PHASE 1 (homepage publique).
- **Fonctionnalités ajoutées** :
  - Charte graphique « Néon Club » validée (DEC-013) après présentation de trois directions ; contraintes actées : mobile-first, pleine largeur desktop (1560 px), contraste texte renforcé.
  - Tokens SCSS : `styles/_variables.scss`, `styles/_mixins.scss` (breakpoints min-width, conteneur, labels mono, display) ; refonte `index.scss`.
  - Internationalisation FR/EN (DEC-014) : `config/i18n.js`, `locales/fr.json`, `locales/en.json` — français par défaut, préférence localStorage.
  - Composants communs : Button (3 variantes), SoonBadge (« à venir »), SectionTitle, Waveform (canvas animé, respecte prefers-reduced-motion), LanguageSwitcher.
  - Layout : Header fixe (logo, ancres, langue, CTA, burger mobile), Footer (colonnes, mentions honnêtes).
  - Homepage — 12 sections dans l'ordre imposé : Hero + waveform, 7 sections modules génériques pilotées par `config/homeModules.js` (Academy, Tools, Library Manager, Discovery, AI Set Builder, DJ Map, Booking), section établissements, formules (sans tarifs — non définis), appel à l'inscription (bouton désactivé « ouvre bientôt »), footer.
  - `public/index.html` : polices Audiowide/Manrope/IBM Plex Mono.
- **Modifications** : App.js (Header/Footer autour de l'Outlet), index.js (import i18n), suppression du placeholder HomeScreen.scss.
- **Corrections** : Aucune.
- **Fichiers concernés** : ~25 fichiers sous frontend/src (styles/, config/, locales/, components/common/, components/layout/, screens/HomeScreen/), public/index.html, DECISIONS.md (DEC-013, DEC-014), ROADMAP.md, CHANGELOG.md.
- **Tests réalisés** (après installation des dépendances i18n le 2026-12-22) :
  - Installation i18n : les deux tentatives du propriétaire échouaient — (1) conflit npm ERESOLVE de CRA 5 → corrigé par `frontend/.npmrc` (`legacy-peer-deps=true`) ; (2) `NODE_OPTIONS` cassé hérité par la session → commande ré-exécutée avec la variable neutralisée. Paquets installés : react-i18next 17, i18next 26, languagedetector 8.
  - Compilation : réussie (seuls les avertissements bénins habituels : API Sass legacy, asset dev hors output.path).
  - Vérification visuelle dans Chrome (desktop 1568px) : hero néon + waveform animée, les 7 sections modules avec badges « à venir », section établissements, 4 cartes de formules sans tarifs, CTA inscription désactivé, footer — tout conforme à la charte « Néon Club ».
  - Bascule FR → EN vérifiée (navigation, hero, badges « Coming soon ») puis retour FR.
  - Rendu mobile NON vérifié visuellement (Chrome a refusé le redimensionnement de la fenêtre maximisée) — CSS écrit mobile-first, à contrôler via F12 mode appareil.
- **Problèmes restant à résoudre** :
  - Vérifier le rendu mobile/tablette (menu burger) puis faire valider la homepage par le propriétaire (statuts « À valider » → « Terminé »).
  - Favicon et logo définitifs à produire.
  - Dossier `media/` ajouté par le propriétaire à la racine (2 PNG de roues Camelot, ~1,4 Mo) destiné à de futurs téléchargements — usage à intégrer plus tard (module DJ Tools), non branché pour l'instant.

## 2026-12-22 — Connexion MongoDB Atlas et validation complète de la PHASE 0

- **Phase concernée** : PHASE 0 (initialisation) — clôture.
- **Fonctionnalités ajoutées** :
  - backend/config/dnsFix.js : résolveurs DNS publics (8.8.8.8, 1.1.1.1, 8.8.4.4) pour le module dns de Node — le resolver du poste refuse les requêtes SRV exigées par mongodb+srv:// (erreur « querySrv ECONNREFUSED »). Même correctif que le projet de référence, mais embarqué dans le projet au lieu d'un NODE_OPTIONS global de poste. Importé en deuxième ligne de server.js.
- **Modifications** :
  - backend/server.js : import de config/dnsFix.js après loadEnv.js.
  - .env : ajout du nom de base `/decklab?retryWrites=true&w=majority` à MONGO_URI (le mot de passe a été corrigé par le propriétaire — le placeholder `<db_password>` d'Atlas n'avait pas été remplacé, d'où « bad auth »).
- **Corrections** : Aucune autre.
- **Fichiers concernés** : backend/config/dnsFix.js (créé), backend/server.js, .env (hors dépôt), ROADMAP.md, CHANGELOG.md.
- **Tests réalisés** (tous passés) :
  - Démarrage backend : « MongoDB Connected: ac-b5c8c9a-shard-00-00.tdjmj9e.mongodb.net » (cluster Atlas M0).
  - GET http://localhost:5000/api/health → `{"status":"ok","service":"decklab-api","environment":"development"}`.
  - GET http://localhost:5000/api/inconnu → 404 JSON via errorMiddleware (stack visible en développement, masquée en production — comportement attendu).
  - Proxy frontend : GET http://localhost:3000/api/health → même réponse, chaîne frontend → backend → MongoDB validée de bout en bout.
- **Problèmes restant à résoudre** :
  - Favicon toujours manquant (identité visuelle à définir au cadrage graphique PHASE 1).
  - **PHASE 0 terminée.** Prochaine étape : cadrage graphique puis développement de la homepage (PHASE 1), après validation du propriétaire.

## 2026-12-22 — Vérification du démarrage après installation des dépendances

- **Phase concernée** : PHASE 0 (initialisation) — vérifications après `npm install` et création du `.env` par le propriétaire du projet.
- **Fonctionnalités ajoutées** : Aucune.
- **Modifications** :
  - frontend/package.json : retrait de `react-app/jest` de l'eslintConfig (erreur de compilation CRA « Environment key "jest/globals" is unknown », incompatibilité de versions ESLint ; aucun test n'existe encore — à réintroduire si besoin lors de la mise en place des tests).
- **Corrections** (environnement machine, hors projet) :
  - `C:\Users\Support\Documents\WindowsPowerShell\Microsoft.PowerShell_profile.ps1` : mise en commentaire de la ligne `$env:NODE_OPTIONS = "--require C:\Users\sec\node-config\dns-fix.js"` — elle pointait vers un fichier et un profil utilisateur inexistants et faisait échouer toute commande node/npm lancée depuis PowerShell (ligne conservée en commentaire, réversible).
- **Fichiers concernés** : frontend/package.json, ROADMAP.md, CHANGELOG.md, profil PowerShell utilisateur (hors projet).
- **Tests réalisés** :
  - Frontend : `npm start` → compilation réussie (avertissements bénins uniquement : dépréciations webpack-dev-server internes à CRA, API legacy Dart Sass, avertissement dev « asset outside output.path »), page servie en HTTP 200 sur http://localhost:3000 avec le titre DeckLab.
  - Backend : démarrage impossible — `MONGO_URI` est vide dans le `.env` et aucun MongoDB local n'écoute sur le port 27017 (vérifié). `config/db.js` arrête le processus si la connexion échoue (comportement hérité du projet de référence).
- **Problèmes restant à résoudre** :
  - Renseigner `MONGO_URI` : soit MongoDB Atlas (cluster cloud), soit installation de MongoDB Community Server en local — décision du propriétaire du projet.
  - Vérifier ensuite le démarrage du backend et GET /api/health.
  - Favicon toujours manquant (cadrage graphique PHASE 1).

## 2026-12-22 — Initialisation de la structure backend/frontend

- **Phase concernée** : PHASE 0 (initialisation), sur instruction explicite du propriétaire du projet (qui a demandé l'initialisation en miroir du projet `outil_en_ligne_qc - dev`, cf. CLAUDE.md §17 et DEC-012).
- **Fonctionnalités ajoutées** :
  - Monorepo : `package.json` racine (type module, scripts `start`/`server`/`client`/`dev` via concurrently), `.gitignore`, `exemple.env`.
  - Backend Express (squelette) : `server.js` (compression, cookie-parser, cors, service du build en production, gestion centralisée des erreurs), `loadEnv.js`, `config/db.js` (connexion Mongoose), middlewares `asyncHandler.js` et `errorMiddleware.js`, première paire contrôleur/route de démonstration des conventions (`healthController.js` / `healthRoutes.js`, GET /api/health). Dossiers prêts : models, services, utils, socket, scripts, migrations, data.
  - Frontend CRA (squelette) : `package.json` (react-scripts 5, React 19, React Router 7, Redux Toolkit 2, sass, proxy vers :5000), `public/` (index.html DeckLab, manifest, robots), `src/` avec `index.js` (createBrowserRouter), `App.js` (Outlet), `store.js`, `slices/apiSlice.js` (RTK Query central), `constants.js`, `setupProxy.js`, `index.scss` (reset + palette sombre provisoire violet/noir/anthracite, à consolider au cadrage graphique PHASE 1), écran provisoire `screens/HomeScreen/`. Dossiers prêts : assets, components/common, components/layout, hooks, contexte, config, utils.
  - `uploads/` et `docs/` conservés à la racine.
- **Modifications** : ROADMAP.md — mise à jour des statuts PHASE 0.
- **Corrections** : Aucune.
- **Fichiers concernés** : package.json, .gitignore, exemple.env, backend/* (8 fichiers), frontend/* (14 fichiers), ROADMAP.md, CHANGELOG.md.
- **Tests réalisés** : Aucun test d'exécution possible — les dépendances ne sont pas installées (règle CLAUDE.md §3 / DEC-004 : installation par le propriétaire). À vérifier après `npm install` : démarrage via `npm run dev`, réponse de GET /api/health, affichage de l'écran d'accueil provisoire.
- **Problèmes restant à résoudre** :
  - Exécuter `npm install` à la racine puis dans `frontend/`.
  - Créer `.env` à partir de `exemple.env` et renseigner `MONGO_URI` (le serveur s'arrête si la connexion MongoDB échoue).
  - Ajouter un favicon (`frontend/public/favicon.ico`) — identité visuelle à définir au cadrage graphique.
  - La palette SCSS est provisoire : à valider lors du cadrage graphique de la PHASE 1.

## 2026-12-22 — Mise en place de la documentation du projet

- **Phase concernée** : Pré-phase (cadrage et documentation, avant PHASE 0/1).
- **Fonctionnalités ajoutées** : Aucune fonctionnalité applicative. Création de la mémoire documentaire officielle du projet (5 fichiers).
- **Modifications** :
  - CLAUDE.md : ajout de la section 16 (rôle des fichiers de documentation et règles de mise à jour) et de la section 17 (structure technique cible monorepo backend/frontend, inspirée du projet de référence `outil_en_ligne_qc - dev`). Contenu existant intégralement conservé.
  - Création de ROADMAP.md : toutes les fonctionnalités de CLAUDE.md organisées par phase et par module, avec priorités, statuts et dépendances.
  - Création de IDEAS.md : réservoir d'idées vide avec modèle de fiche et règles.
  - Création de CHANGELOG.md : ce fichier.
  - Création de DECISIONS.md : registre des décisions déjà explicitement validées dans CLAUDE.md (DEC-001 à DEC-012).
- **Corrections** : Aucune.
- **Fichiers concernés** : CLAUDE.md (modifié), ROADMAP.md (créé), IDEAS.md (créé), CHANGELOG.md (créé), DECISIONS.md (créé).
- **Tests réalisés** : Aucun (documentation uniquement, pas de code applicatif).
- **Problèmes restant à résoudre** :
  - Le fichier de cadrage est nommé `claude.md` (minuscules) sur le disque ; renommage en `CLAUDE.md` à envisager pour la cohérence (sans incidence sous Windows, insensible à la casse).
  - La structure technique (backend, CRA, MongoDB, dépendances) reste à initialiser personnellement par le propriétaire du projet (CLAUDE.md §3 et §17) ; les dossiers `frontend/` et `uploads/` existent mais sont vides.
