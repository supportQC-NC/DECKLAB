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

## 2026-12-30 — Devis PDF, dashboard pro, défis & programmes Academy, revenus admin (DEC-087)

- **Phase concernée** : PHASE 4 (§6, §7, §4.1) + PHASE 3 (pilotage) — « ok fait tout ca ::!! ».
- **Fonctionnalités ajoutées** :
  1. **Devis PDF (§6)** : utils/pdfQuote.js (moteur PDF maison mutualisé — Content/assemblePdf/couleurs exportés de pdfInvoice, facture refactorée sans changement de rendu) ; POST /api/users/me/quote-pdf (lignes validées, numérotation personnelle atomique user.quoteCounter → DEVIS-2026-0001, devise EUR/XPF/USD/CHF/CAD, mention légale libre, conditions 5 lignes) ; FeeTool : bouton « 📄 Générer un devis PDF » (connectés) avec formulaire client/prestation/légal/conditions → téléchargement direct. Testé hors ligne : PDF 3,4 Ko valide.
  2. **Tableau de bord pro /pro (§7)** : GET /api/venues/pro/overview (fiches créées+revendiquées+co-gérées agrégées : candidatures pending + 5 dernières, avis sans venueReply, vues 30 j, offres ouvertes, campagnes actives) ; ProDashboardScreen (6 cartes, réutilise Dashboard.scss) ; lien « Tableau de bord » en tête des liens pro du burger.
  3. **Défi hebdo Academy (§4.1)** : backend/data/practiceChallenges.js (26 exercices concrets FR/EN, cyclés par semaine ISO), ChallengeCompletionModel (unique user×semaine), GET /api/academy/challenge/current + POST /complete (+10 XP, erreur claire si déjà relevé) ; bandeau défi sur la page Academy (titre, description, compteur communautaire, bouton « Je l'ai relevé »).
  4. **Programme d'entraînement IA (§4.1)** : trainingService (4 semaines, séances minutées respectant le volume horaire, étapes mesurables, livrable final), POST /api/ai/training (2 crédits remboursables, +5 XP), écran /academy/training (niveau/objectifs/heures/matériel → programme détaillé).
  5. **Revenus admin /admin/revenue** : GET /api/admin/revenue (12 mois par source avec mois à zéro inclus, MRR = actifs×tarif courant, conversion essai→payant, expirations sous 7 j) ; AdminRevenueScreen (stats, graphe 12 mois empilé par source avec légende, table des expirations) ; entrée sidebar « Revenus » (groupe Pilotage).
- **Fichiers concernés** : backend : utils/pdfInvoice (refactor exports) + pdfQuote (nouveau), userController (+generateQuotePdf) + userRoutes, UserModel (quoteCounter), venueController (+getProOverview) + venueRoutes, data/practiceChallenges.js + ChallengeCompletionModel (nouveaux), academyController (+2) + academyRoutes, services/trainingService.js (nouveau), creditService (training:2), aiController (+trainingProgram) + aiRoutes, adminController (+getRevenueStats) + adminRoutes ; frontend : FeeTool (section devis), ProDashboardScreen (nouveau), AcademyScreen + Academy.scss (bandeau défi), TrainingScreen (nouveau), AdminRevenueScreen (nouveau) + AdminLayout(.scss) (nav + graphe), Header (lien pro), index.js (3 routes), slices venues/academy/ai/admin ; locales FR/EN (tools.fee.quote.*, proDash.*, academy.challenge.*, training.*, admin.revenue.*, admin.nav.revenue).
- **Tests réalisés** : npm test 13/13 ; node --check sur les 16 fichiers backend ; build CRA « Compiled successfully » ; parité FR/EN 2449 = 2449 ; PDF de devis généré et validé hors ligne (%PDF-1.4 → %%EOF).
- **Problèmes restant à résoudre** : devis non stockés en base (v1 : téléchargement direct, compteur seul persisté) ; le graphe revenus n'affiche pas les remboursements en négatif (comptés dans le mois d'encaissement).

## 2026-12-30 — Calculateur de cachet : champ taxe TVA/TGC, totaux HT/TTC

- **Phase concernée** : PHASE 4 — DJ Tools (demande propriétaire).
- **Modifications** : FeeTool : nouveau champ « Taxe TVA/TGC (%) » (pas 0,5) — le cachet calculé devient le **Total HT**, la taxe s'ajoute en ligne dédiée (« Taxe (x %) ») et donne le **Total TTC** ; la fourchette basse/haute et le récapitulatif copiable portent désormais sur le TTC ; les lignes taxe/TTC n'apparaissent que si la taxe est > 0 (comportement inchangé sinon).
- **Fichiers concernés** : FeeTool.jsx ; locales FR/EN (tools.fee.taxPct/tax/totalHt/totalTtc).
- **Itération lisibilité (propriétaire : « 3 chiffres différents, les users vont être perdus »)** : UN SEUL chiffre en grand — « 💡 Cachet conseillé (TTC) » ; la fourchette devient deux cartes explicites : « Plancher (−10 %) : ne descendez pas en dessous » et « Haut de fourchette (+15 %) : si forte demande » ; le tableau est titré « Détail du calcul » ; récap copiable aligné (conseillé + plancher + haut).
- **Tests réalisés** : build CRA « Compiled successfully » ; parité FR/EN 2388 = 2388.
- **Problèmes restant à résoudre** : aucun.

## 2026-12-30 — Mix Analyzer fréquentiel, avis matériel, sonde chaîne audio (DEC-086)

- **Phase concernée** : PHASE 4 (§4.8 complété, §4.7 enrichi) — « ok fait tout ca ! ».
- **Fonctionnalités ajoutées** :
  1. **Analyse fréquentielle du Mix Analyzer (§4.8, dernier item manquant)** : analyzeMix calcule 3 bandes par filtres un pôle (basses <150 Hz, médiums 150 Hz–2 kHz, aigus >2 kHz) — % d'énergie par segment + balance globale ; affichage « Balance fréquentielle » (3 barres + verdict : basses envahissantes / aigus agressifs / équilibré) ; le rapport IA reçoit la balance et doit l'analyser (prompt mis à jour). Toujours 100 % local.
  2. **Avis communautaires matériel** : modèle EquipmentReview (1-5 étoiles, ≥20 caractères, badge « Propriétaire », unique par user×machine), routes GET/POST /api/equipment/:slug/reviews (optionalAuth / protégé + limite 10/24 h) et DELETE /api/equipment/reviews/:id (auteur = suppression ; admin = retrait motivé journalisé, statut removed conservé) ; agrégats ratingStats recalculés à chaque écriture ; fiche : note moyenne ★, liste des avis, formulaire dépôt/édition.
  3. **Sonde chaîne audio sur /admin/health** : audioToolsService (spawn défensif avec timeout 5 s, cache 10 min) — présence du venv Python (Demucs) et de FFmpeg, versions affichées. Constat : la chaîne Python §2 existait déjà (stems Demucs), ce chantier devient une simple sonde.
- **Fichiers concernés** : backend : EquipmentReviewModel (nouveau), EquipmentModel (ratingStats), equipmentController (+3 handlers + refreshRatingStats), equipmentRoutes (3 routes + rate limit), services/audioToolsService.js (nouveau), mixReportService (balance au prompt), adminController (audioTools dans health) ; frontend : utils/analysis.js (bandes 3 filtres), MixAnalyzerScreen + MixAnalyzer.scss (section balance), EquipmentDetailScreen + Equipment.scss (avis complets), equipmentApiSlice (+3 endpoints), apiSlice (tag EquipmentReviews), AdminHealthScreen (section chaîne audio) ; locales FR/EN (mixanalyzer.spectral/band*/verdicts, equipment.reviews.*, admin.health.audio*).
- **Tests réalisés** : npm test 13/13 ; node --check sur les 7 fichiers backend ; build CRA « Compiled successfully » ; parité FR/EN 2377 = 2377.
- **Problèmes restant à résoudre** : les seuils de verdict spectral (65 %/40 %) sont des heuristiques à affiner à l'usage ; signalement des avis matériel par la communauté (ReportButton) non branché — à relier au module signalements si le volume le justifie.

## 2026-12-30 — Visibilité Equipment (SEO + vitrine) et modération admin des offres (DEC-085)

- **Phase concernée** : PHASE 3 (back-office, trou comblé) + Transverse SEO — suite directe de DEC-084 (« passe a la suite »).
- **Fonctionnalités ajoutées** :
  1. **SEO serveur DJ Equipment** : métadonnées statiques /equipment et /resources, métadonnées dynamiques /equipment/:slug (titre « Marque Nom — specs, docs », description nettoyée du markdown, photo en og:image), fiches publiées ajoutées au sitemap.xml (limite 1000), page module features/equipment dans FEATURE_META.
  2. **Vitrine homepage** : DJ Equipment ajouté en 8e carte de la section modules (icône, lien /equipment) + page « En savoir plus » /features/equipment complète (tagline, 3 bénéfices, 3 étapes, checklist) — contenu honnête : specs vérifiées, docs officielles, conseils par niveau.
  3. **Admin Offres de prestations (PHASE 3)** : le backend (GET/DELETE /api/admin/gigs) existait SANS interface — écran /admin/gigs ajouté (filtre par statut, fermeture, suppression avec candidatures) + nouvel endpoint PUT /api/admin/gigs/:id/close (journalisé) + entrée sidebar « Offres » (groupe Business).
- **Fichiers concernés** : backend : bookingController (+closeGig), adminRoutes, seoService (meta equipment/resources + fiche dynamique + sitemap) ; frontend : config homeModules + featurePages (entrée equipment), slices adminApiSlice (gigs) + apiSlice (tag AdminGigs), screens admin/AdminGigsScreen (nouveau), AdminLayout (nav Offres), index.js (route admin/gigs) ; locales FR/EN (modules.equipment, landing.showcase.items.equipment, feature.equipment.*, admin.gigs.*, admin.nav.gigs).
- **Tests réalisés** : npm test 13/13 ; node --check ; build CRA « Compiled successfully » ; parité FR/EN 2354 = 2354.
- **Problèmes restant à résoudre** : les métadonnées serveur ne s'activent qu'en production (Express sert le build) — à vérifier après mise en ligne via « voir la source » sur /equipment/<slug>.

## 2026-12-30 — DJ Equipment, Mashup Finder, placements sponsorisés actualités/offres (DEC-084)

- **Phase concernée** : PHASE 4 — deux modules du cadrage jamais construits (§4.7, §4.5) + suite monétisation (§8). Validation « fait tout ca ! ».
- **Fonctionnalités ajoutées** :
  1. **DJ Equipment (§4.7)** : EquipmentModel (7 catégories du cadrage, specs, niveau, prix indicatif, liens officiels), lecture publique /api/equipment (filtres catégorie/marque/recherche + marques distinctes) et /api/equipment/:slug (avec suggestions même catégorie), CRUD admin journalisé ; écrans /equipment (catalogue cartes + filtres) et /equipment/:slug (fiche specs + markdown + liens officiels), lien « Matériel » dans le burger ; AdminEquipmentScreen (formulaire complet, specs en « libellé : valeur », publication) + entrée sidebar ; **seed de 14 références réelles** (`npm run equipment:seed`) : DDJ-FLX4/FLX10, CDJ-3000, SL-1200MK7, DJM-A9, Xone:96, PLX-CRSS12, Seventy-Two MKII, OPUS-QUAD, HDJ-X10, EON715, Serato DJ Pro, rekordbox, Traktor Pro 4 — specs issues des pages constructeurs.
  2. **Mashup Finder (§4.5, promesse DJ Pro enfin tenue)** : service mashupService (prompt JSON, liste fermée, garde-fou anti-invention), POST /api/ai/mashup (gate DJ Pro/admin dédié + 2 crédits remboursables, +5 XP), écran /mashup : saisie « titre ; BPM ; clé ; type », objectif libre, résultats en cartes (score /10, harmonie, tempo chiffré, plan de construction, avertissements), teaser verrouillé 🔒 vers /pricing pour les autres plans.
  3. **Placements sponsorisés (§8 suite)** : SponsoredCampaign.placement {map, news, gig} + ref gig ; checkout avec choix d'emplacement (et sélecteur d'offre OUVERTE de la fiche) ; une campagne par fiche ET par emplacement ; **news** : GET /api/sponsor/public/news (3 max) → encarts badgés « Sponsorisé » en une du blog (liseré doré, lien carte) ; **gig** : offres promues badgées + triées en tête de la liste booking ; impressions comptées par emplacement ; colonne Emplacement dans « Mes campagnes » et l'admin ; le filtre carte ne compte plus que les campagnes « map ».
  4. **Droit de réponse (§5.7)** : vérifié DÉJÀ complet (venueReply backend + formulaire + affichage) — aucun code.
- **Fichiers concernés** : backend : EquipmentModel + equipmentController + equipmentRoutes + scripts/seedEquipment.js (nouveaux), services/mashupService.js (nouveau), aiController (+mashupFinder), aiRoutes (gate requireDjPro), creditService (coût mashup:2), SponsoredCampaignModel (placement, gig), sponsorController (placement + getPublicNewsSponsors), sponsorRoutes (route publique), venueController (filtre placement map), bookingController (flag sponsored + impressions), server.js, package.json (equipment:seed) ; frontend : slices equipmentApiSlice (nouveau), aiApiSlice (findMashups), sponsorApiSlice (getNewsSponsors), apiSlice (tags Equipment/AdminEquipment) ; screens equipment/EquipmentScreen + EquipmentDetailScreen + Equipment.scss (nouveaux), ai/MashupScreen.jsx (nouveau), admin/AdminEquipmentScreen.jsx (nouveau), AdminSponsorScreen (colonne), ProVenuesScreen (emplacement + sélecteur d'offre), BookingScreen (badge + tri), BlogScreen + Blog.scss (encarts sponsorisés), Header (nav.equipment), AdminLayout (nav matériel), index.js (4 routes) ; locales FR/EN (equipment.*, mashup.*, venues.sponsor.placement*, admin.equipment.*).
- **Tests réalisés** : npm test 13/13 ; node --check backend ; build CRA « Compiled successfully » ; parité FR/EN 2311 = 2311.
- **Problèmes restant à résoudre** : lancer `npm run equipment:seed` pour peupler le catalogue ; photos des fiches matériel à ajouter (champ prêt, aucune image embarquée pour éviter tout droit d'auteur) ; avis communautaires matériel et affiliation (§9) reportés ; analyse audio réelle du Mashup Finder (chaîne Python/FFmpeg) reportée.

## 2026-12-30 — Campagnes sponsorisées, co-gestion, préférences push, sauvegarde auto, checklist prod (DEC-083)

- **Phase concernée** : PHASE 4 (monétisation établissements §8, espace pro §7) + Transverse — les 4 axes validés (« oui fait tout ca »).
- **Fonctionnalités ajoutées** :
  1. **Campagnes sponsorisées (§8)** : modèle SponsoredCampaign ; checkout MobuPay (nouveau type de paiement "sponsor", plan sponsor_7j/14j/30j) ; activation idempotente à l'encaissement (webhook + relecture) avec notification et facture PDF dédiée ; badge « Sponsorisé » doré + tri en tête de liste sur la carte ET badge sur la fiche ; stats impressions/clics incrémentées en fire-and-forget ; tarif configurable (Setting sponsor.pricePerDayEur, défaut 2 €/j, cache 60 s) ; une campagne en cours max par fiche ; espace pro : bouton « 📣 Sponsoriser » (3 durées avec prix) + tableau « Mes campagnes » ; admin : écran /admin/sponsor (actives, revenus, annulation motivée journalisée) + lien sidebar « Campagnes ».
  2. **Co-gestion des fiches (§7)** : venue.managers (5 max), invitation par e-mail d'un compte pro actif (POST/DELETE /api/venues/:id/managers), le propriétaire seul invite/retire, le co-gestionnaire peut se retirer ; canManageVenue et getMyVenues étendus ; UI « 🤝 Équipe » (liste, invitation, retrait) ; notification à l'invité.
  3. **Préférences push par catégorie** : user.pushPrefs (booking/messages/community/promo/system, défaut tout actif) ; pushService mappe chaque type de notification vers une catégorie et respecte la préférence (l'in-app n'est jamais filtré) ; GET/PUT /api/notifications/push/prefs ; bloc « ⚙ Préférences push » dans le centre de notifications.
  4. **Sauvegarde automatique** : services/backupService.js (runBackup + rotation + statut) partagé par npm run db:backup ET un balayage quotidien (BACKUP_ENABLED=true, BACKUP_KEEP=7, première passe 5 min après démarrage) ; ligne « Sauvegarde MongoDB quotidienne » sur /admin/health.
  5. **docs/PRODUCTION.md** : checklist complète de mise en ligne (env fail-fast, HTTPS/proxy/pm2, SPF/DKIM/DMARC, sauvegardes hors machine + test de restauration, comptes démo, 2FA admins, legal.seller, monitoring, parcours de paiement réel).
- **Fichiers concernés** : backend : models SponsoredCampaignModel (nouveau), PaymentModel (type sponsor), VenueModel (managers), UserModel (pushPrefs) ; controllers sponsorController (nouveau), paymentController (branche sponsor + facture), venueController (sponsored sur carte/fiche + managers), adminController (backup dans health) ; routes sponsorRoutes (nouveau), venueRoutes, notificationRoutes (push/prefs) ; services backupService (nouveau), pushService (filtre catégories), notificationService (type transmis) ; scripts/backupMongo.js (refonte sur le service) ; server.js (routes + scheduleBackups) ; exemple.env (BACKUP_*) ; frontend : slices sponsorApiSlice (nouveau), venuesApiSlice (managers), notificationsApiSlice (prefs), apiSlice (tags Sponsor/AdminSponsor/PushPrefs) ; screens AdminSponsorScreen (nouveau), ProVenuesScreen (sponsor + équipe + campagnes), MapScreen/VenuePanel (badge + tri), NotificationsScreen (préférences), AdminHealthScreen (ligne backup) ; AdminLayout (nav Campagnes) ; index.js (route admin/sponsor) ; _shared.scss (pill sponsorisé), MapScreen.scss, ProVenues.scss ; locales FR/EN (venues.sponsor.*, venues.managers.*, map.sponsored, notifications.prefs.*, admin.sponsor.*, admin.health.backup*) ; docs/PRODUCTION.md (nouveau).
- **Tests réalisés** : npm test 13/13 ; node --check sur les 16 fichiers backend touchés ; build CRA « Compiled successfully » ; parité FR/EN 2246 = 2246.
- **Problèmes restant à résoudre** : placement sponsorisé dans les actualités et promotion d'offres (§8) reportés ; le test de bout en bout du checkout sponsor nécessite le sandbox MobuPay (payer 7 j, vérifier badge + stats) ; les cases 🔲 de docs/PRODUCTION.md sont des actions propriétaire (hébergeur, DNS, juriste).

## 2026-12-30 — « Mon espace », Santé système, recherche admin, push web + lot qualité (DEC-082)

- **Phase concernée** : Transverse + PHASE 3 (administration) — les 6 propositions validées (« fait tout ça et je lance en parallèle le install web push ! »).
- **Fonctionnalités ajoutées** :
  1. **« Mon espace » (/dashboard)** : hub personnel post-connexion — prochaines dates confirmées (3), candidatures en attente, crédits IA + date de rechargement, reprise de formation Academy (barre de progression, certificat), carte Promo Studio (relances dues / teaser DJ Pro), activation des notifications push, raccourcis outils/ressources/carte (+ offres ouvertes pour les pros). Endpoint agrégé unique `GET /api/users/me/overview` (requêtes en parallèle). La connexion atterrit sur /dashboard ; lien « Mon espace » dans le burger.
  2. **Santé système (/admin/health)** : ping MongoDB, uptime/mémoire/version Node, NODE_ENV, présence des secrets d'env (booléens uniquement), derniers balayages (liens Ressources, Promo) — poll 30 s. Script **`npm run db:backup`** (backend/scripts/backupMongo.js) : dump JSON de chaque collection dans backups/<horodatage>/ (gitignoré).
  3. **Recherche globale admin** : champ dans la sidebar → `GET /api/admin/search` (regex échappée, users/articles/fiches/ressources, 5 par type), résultats groupés cliquables. Masquée aux modérateurs.
  4. **Bannière 2FA** dans le back-office tant que l'admin connecté n'a pas activé la double authentification (lien direct profil).
  5. **Push web (infrastructure complète, défensive)** : modèle PushSubscription, pushService (import dynamique `web-push` — no-op proprement tant que la dépendance/les clés VAPID manquent), envoi branché dans notify() ET notifyBulk(), routes /api/notifications/push/{key,subscribe}, gestionnaires `push`/`notificationclick` dans sw.js, `npm run push:keys` (génération VAPID), variables documentées dans exemple.env.
- **Modifications (lot qualité, reliquat d'audit)** :
  - **Paiements admin paginés** (50/page via `?page`, ancien contrat tableau conservé sans paramètre).
  - **Palette de recherche (Ctrl+K)** : piège à focus Tab/Shift+Tab + restitution du focus au bouton déclencheur à la fermeture (a11y).
  - **Exports CSV streamés** : les 3 exports admin écrivent ligne à ligne depuis un curseur Mongoose (`.cursor()`) — mémoire plate quel que soit le volume.
  - linkCheckService/promoReminderService exposent `lastRun`/`lastSweep` pour l'écran santé.
- **Fichiers concernés** : backend : adminController (+getSystemHealth, +globalAdminSearch), adminRoutes, userController (+getMyOverview), userRoutes, paymentController (pagination), exportController (streaming), notificationService, notificationRoutes, services/pushService.js (nouveau), models/PushSubscriptionModel.js (nouveau), scripts/backupMongo.js + generateVapidKeys.js (nouveaux), linkCheckService, promoReminderService, package.json (db:backup, push:keys), exemple.env, .gitignore ; frontend : screens/dashboard/DashboardScreen.jsx + Dashboard.scss (nouveaux), screens/admin/AdminHealthScreen.jsx (nouveau), AdminLayout.jsx/.scss (recherche, lien santé, bannière 2FA), GlobalSearch.jsx (focus), Header.jsx (lien Mon espace), LoginScreen (redirection), index.js (routes /dashboard, admin/health), public/sw.js (handlers push), slices admin/users/notifications, locales FR/EN (dash.*, admin.health.*, admin.search.*, admin.twoFa*).
- **Tests réalisés** : `npm test` 13/13 ; node --check sur les contrôleurs touchés ; build CRA « Compiled successfully », zéro warning ; parité FR/EN 2204 = 2204.
- **Problèmes restant à résoudre** : le push reste inactif tant que `web-push` n'est pas installé (en cours côté propriétaire) puis `npm run push:keys` → coller VAPID_PUBLIC_KEY/VAPID_PRIVATE_KEY (+ VAPID_SUBJECT) dans le .env et redémarrer. L'écran Santé système affichera alors les deux clés en ✓.

## 2026-12-30 — Solde de l'audit : robustesse, N+1, exports, finitions frontend

- **Phase concernée** : Transverse — suite directe du lot sécurité (« continue »).
- **Corrections** :
  - **errorHandler** honore `err.statusCode` posé par les services (402 crédits, etc.) — plus de re-traduction manuelle dans les contrôleurs (audit §4.2).
  - **Compteur « soirées sauvées »** de GET /api/gigs : scan non borné remplacé par un cache 5 min (audit §3.1) — l'endpoint public le plus chaud ne balaye plus les candidatures à chaque affichage.
  - **Notifications en masse** : `notifyBulk` (insertMany non ordonné + SSE) remplace les boucles séquentielles des alertes SOS (≤500 écritures une à une) et des recherches sauvegardées (audit §3.2).
  - **matchingService.findCandidates** borné (.limit(1000)) et `.lean()` — il chargeait toute la table des DJs en documents Mongoose à chaque publication d'offre (audit §3.3).
  - **Exports CSV admin** : neutralisation de l'injection de formules tableur (préfixe sur = + - @, audit #15) — même protection que l'export Promo.
  - **Process** : `unhandledRejection` journalisé, `uncaughtException` → sortie propre, SIGTERM/SIGINT ferment le serveur en terminant les requêtes en cours (garde-fou 10 s) (audit §4.4).
  - **Frontend** : RouteErrorScreen traduit FR/EN et n'affiche plus le message technique brut en production (audit L9) ; palette de recherche : `aria-label` du dialogue + clé `search.close` dédiée au lieu d'un libellé emprunté au module Party (audit M5/M6).
- **Fichiers concernés** : backend : errorMiddleware, bookingController, notificationService, matchingService, exportController, server.js ; frontend : RouteErrorScreen, GlobalSearch, locales FR/EN (routeError.*, search.close).
- **Tests réalisés** : npm test 13/13 ; node --check ; build CRA « Compiled successfully » ; parité FR/EN 2149 = 2149.
- **Problèmes restant à résoudre** : derniers points d'audit non traités (volontairement, plus lourds) : pagination réelle des paiements admin, `.lean()` systématique sur les lectures restantes, exports CSV en flux (gros volumes), focus trap complet de la palette de recherche. À reprendre dans un futur lot qualité.

## 2026-12-30 — Corrections de sécurité de l'audit + Promo Studio itération 6 (« fait tout ça ! »)

- **Phase concernée** : Transverse (sécurité) + PHASE 4 (Promo Studio) — validation propriétaire des 12 propositions.
- **Corrections de SÉCURITÉ (audit du matin, enfin appliquées)** :
  1. **Paiements idempotents** : la capture est réclamée atomiquement (`findOneAndUpdate status ∉ {captured, refunded}`) côté webhook ET côté polling getStatus — un retry MobuPay ne double plus jamais crédits/abonnement ; aucune régression possible depuis captured/refunded ; **signature V1 sans timestamp supprimée** (rejouable à l'infini).
  2. **Uploads d'images durcis** : extension stockée dérivée du MIME validé (plus jamais de l'originalname) sur les 7 storages d'images + justificatifs (PDF inclus), double contrôle MIME + extension d'origine — le XSS stocké « x.html déclaré image/png » est mort.
  3. **Sessions** : reset de mot de passe → toutes les sessions révoquées ; changement de mot de passe → toutes sauf la courante ; désactivation admin → purge immédiate ; `protect` vérifie `isActive` à chaque requête, branche legacy sans jti supprimée, try limité à jwt.verify (une panne Mongo redevient une 500, plus une fausse 401) ; `optionalAuth` aligné (jti + isActive).
  4. **server.js** : en-têtes de sécurité maison sans dépendance (nosniff, X-Frame-Options sauf /embed, Referrer-Policy, Permissions-Policy, HSTS en prod), `trust proxy`, `x-powered-by` désactivé, **démarrage fail-fast** en prod si JWT_SECRET/MONGO_URI/TURNSTILE_SECRET_KEY/MOBUPAY_WEBHOOK_SECRET manquent (avertissements en dev).
  5. **Index MongoDB** : Application{gig,status}{dj,status}, Gig{venue,status}{createdBy,date}{isSos,status}, User{subscription}{role,isActive,verified}{public,city}, Payment{type,status,createdAt}, **TTL 90 j sur Notification** ; **cache TTL maison** (utils/ttlCache.js) sur Setting/Plan (60 s) avec invalidation sur chaque écriture admin — 2 lectures Mongo économisées par action IA, plans en cache sur l'accueil.
  6. **Premiers tests automatisés** : `npm test` (node --test natif, zéro dépendance) — 13 tests verts : coffre AES-GCM (aller-retour, IV aléatoire, falsification rejetée), signatures webhook (V2 valide, corps modifié, anti-rejeu, V1 rejetée, fail-closed), cache TTL.
- **Promo Studio itération 6** :
  7. **Smartlink de sortie** : page publique /r/<slug> (slug unique anti-énumération, compteur de visites) — carte néon avec artiste, sortie, boutons par lien d'écoute, lien EPK, « Propulsé par DeckLab » ; bouton 🔗 côté campagne (créer/copier, visites affichées).
  8. **Pont DJ Map → Promo** : bouton « Ajouter à mes cibles Promo » sur chaque fiche établissement de la carte (DJ Pro/admin) — l'annuaire de booking se construit en naviguant.
  9. **Bouton admin ⚡ « Lancer le balayage »** (relances/rappels/rapports immédiats, journalisé).
  10. **Objets A/B** : l'IA fournit 2 variantes d'objet par pitch (subjectAlts) — chips cliquables qui remplacent l'objet dans l'éditeur.
  11. **Photos de presse** : profile.pressPhotos (2 max), upload dédié /uploads/press (règles images durcies), vignettes + suppression dans le profil, galerie sur l'EPK public.
  12. Phase C (APIs officielles Meta/TikTok) : reste Reportée — nécessite comptes développeur et validation des plateformes, hors de portée du code seul.
- **Fichiers concernés** : backend : paymentController, mobupayService, uploadMiddleware, authMiddleware, optionalAuth, userController, adminController, server.js, 5 modèles (index), utils/ttlCache.js (nouveau), creditService, planController, tests/* (nouveaux), PromoCampaignModel (smartlink, subjectAlts), promoController/promoRoutes, promoAiService, UserModel (pressPhotos), userRoutes ; frontend : ReleaseLinkScreen + ReleaseLink.scss (nouveaux), PromoStudioScreen, VenuePanel, ProfileScreen, EpkScreen, AdminPromoTargetsScreen, slices users/promo, Profile.scss, index.js (/r/:slug), locales FR/EN ; package.json (script test).
- **Tests réalisés** : `npm test` 13/13 ; node --check sur tous les fichiers touchés ; build CRA « Compiled successfully » ; parité FR/EN 2144 = 2144.
- **Problèmes restant à résoudre** : redémarrer le serveur (nouveaux middlewares/index — les index se créent au démarrage) ; tester un parcours de paiement sandbox complet pour valider l'idempotence en réel.

## 2026-12-30 — Promo Studio : copilote IA marketing & communication (IDEA-056, DEC-081 — phases A + cœur de B)

- **Phase concernée** : PHASE 4 — ordre du propriétaire (« parfait on code tout ça !! ») après validation du cadrage DEC-081.
- **Fonctionnalités ajoutées** (réservé DJ Pro + admin/superadmin, garde `requirePromo` ; teaser verrouillé avec checklist + CTA offres pour les autres) :
  - **Outreach IA** : annuaire de cibles (labels/médias/radios/blogs/curateurs/plateformes) ; campagnes par sortie (titre, format, date, liens, description) ; pitch IA par cible (objet + corps 120-180 mots + relance J+10, FR/EN, nourri du profil réel — consigne stricte : n'inventer AUCUN fait) ; mini-CRM (à contacter → envoyé → répondu → refusé → signé), copie presse-papiers, lien mailto pré-rempli, page de démos pour les cibles sans e-mail. Coût : 2 crédits/pitch (promo_pitch, configurable).
  - **SMTP personnel (envoi en son nom)** : réglages par DJ (hôte/port/SSL/identifiant/mot de passe d'application/expéditeur), mot de passe **chiffré AES-256-GCM** (utils/cryptoVault.js, clé PROMO_SMTP_KEY ou dérivée de JWT_SECRET), jamais renvoyé au client, bouton « tester la connexion » (verify), **plafond quotidien** d'envois (Setting promo.sendDailyCap, défaut 20), envoi en texte brut depuis l'adresse du DJ.
  - **Plan de com IA** : calendrier éditorial multi-réseaux (1-12 semaines, ≤5 réseaux) réaliste pour un artiste seul — thèmes hebdo, posts concrets par plateforme (jour, format, hashtags), conseils personnalisés. Coût : 3 crédits (promo_plan).
  - **Followers** : comptes suivis (7 plateformes, max 12), relevés manuels groupés + **relevé automatique YouTube** (API Data v3, YOUTUBE_API_KEY), historique en base (SocialSnapshot), sparklines, **prédiction par régression linéaire** (tendance/semaine, projection 4 et 8 semaines, fiabilité affichée honnêtement — jamais « élevée »).
  - **Admin** : écran Annuaire Promo (CRUD complet, consigne RGPD affichée), entrée sidebar 🚀, AdminLog sur toutes les actions.
  - **Seed** `npm run promo:seed` : 6 cibles réelles via leurs pages PUBLIQUES officielles (LabelRadar, SubmitHub, Groover, Spinnin' Demodrop, Tsugi, Mixmag) — aucun e-mail inventé.
- **Fichiers concernés** : backend : models/{PromoTarget,PromoCampaign,PromoPlan,SocialAccount,SocialSnapshot}Model.js (nouveaux), UserModel.js (promoSmtp select:false), controllers/promoController.js (nouveau), routes/promoRoutes.js (nouveau), services/promoAiService.js (nouveau), utils/cryptoVault.js (nouveau), services/creditService.js (coûts promo_*), scripts/seedPromoTargets.js (nouveau), server.js, exemple.env (PROMO_SMTP_KEY, YOUTUBE_API_KEY), package.json (promo:seed) ; frontend : screens/promo/* (nouveaux), screens/admin/AdminPromoTargetsScreen.jsx (nouveau), slices/{apiSlice,promoApiSlice}.js, components/Admin/AdminLayout.jsx, components/layout/Header/Header.jsx, index.js, locales FR/EN (bloc promo.*).
- **Itération 5 (« pousse pour un outil super complet »)** :
  - **Vue kanban du pipeline** : bascule Liste/Kanban — 5 colonnes par statut (compteurs, couleurs par état), cartes compactes (cible, type, ✉ pitch prêt, date d'envoi) avec changement de statut direct, défilement horizontal doux sur mobile.
  - **Historique horodaté par cible** : journal `log` sur chaque relation — notes libres du DJ (appels, retours…) + événements automatiques (envoi du pitch, relance, changements de statut), cap 50 entrées, affiché du plus récent au plus ancien avec saisie rapide.
  - **Rapport hebdo « votre semaine promo »** : balayage quotidien dédoublonné à 6 jours — pour chaque utilisateur ACTIF dans la semaine (envois, relances ou relevés ; silence sinon) : notification in-app + e-mail charte DeckLab (tableau envois/relances/pipeline, deltas de followers par réseau, bouton vers /promo), bilingue selon la préférence utilisateur, **opt-out** `emailPrefs.promoWeekly` avec interrupteur dans l'onglet Réglages.
- **Itération 4 (CRM pro + annuaire visible — retours propriétaire)** :
  - **Onglet « Annuaire » dédié** (correction UX signalée : la gestion des cibles personnelles était invisible) : recherche + filtre par type, section « 🔒 Mes cibles privées » en table avec création/édition/suppression/import CSV, et annuaire global DeckLab en consultation (notes, styles, liens démo).
  - **Relance en un clic** : bouton « Envoyer la relance » sur les cibles en attente depuis 10+ jours — envoie le message J+10 préparé (objet « Re: … ») via le SMTP personnel ; `followUpSentAt` tracé et affiché ; le plafond quotidien compte envois ET relances (helper prepareSend factorisé).
  - **Duplication de campagne** (mêmes cibles, statuts remis à zéro — prêt pour la sortie suivante) et **export CSV du pipeline** (cible/type/email/pays/statut/dates/note, anti-injection de formules).
  - **Filtres par statut** avec compteurs sur le pipeline, et **taux de réponse par type de cible** dans les stats (où votre pitch marche le mieux).
- **Itération 3 (« je valide tout » — les 9 axes d'amélioration)** :
  1. **Séquenceur de relances** : balayage quotidien (promoReminderService, planifié dans server.js) — pitch envoyé depuis 10+ jours sans réponse → notification « ⏰ N relance(s) à envoyer » (une seule fois par cible, champ followUpNotifiedAt) + badge « relance conseillée » sur l'item.
  2. **Statistiques d'outreach réelles** : GET /api/promo/stats (agrégat par statut et par objectif) → bandeau 4 indicateurs (envoyés, réponses, taux de réponse, signés).
  3. **Import CSV de cibles privées** : POST /targets/import (max 50/appel, dédoublonné par nom, plafond 200 respecté, lignes invalides ignorées) + panneau d'import côté écran (format nom;type;email;site;pays;notes).
  4. **Plaquette de booking PDF** : utils/pdfOneSheet.js (même mécanique maison que la facture — zéro dépendance) : nom d'artiste en très grand, barre néon, bio repliée, bloc tarif/dispos/matériel/mobilité, références, liens d'écoute, EPK mis en avant ; GET /api/promo/onesheet.pdf?lang=fr|en + bouton « 📄 Ma plaquette PDF ».
  5. **Langue auto par cible** : sélecteur Auto/FR/EN — en Auto, pitch en français si la cible est dans un pays francophone, anglais sinon.
  6. **Pont plan de com → calendrier** : les posts des plans apparaissent dans /calendar (kind promoPost, accent magenta) — semaine N depuis la création du plan, jour conseillé (fr/en) converti en date réelle, horizon 90 jours.
  7. **Rappels hebdo de relevé + objectifs chiffrés** : rappel « 📈 pensez à votre relevé » si aucun relevé depuis 7 j (dédoublonné 6 j via les notifications) ; objectif par compte (X abonnés pour telle date, champ goal) avec **verdict de trajectoire** (projection à la date cible : « trajectoire OK ✓ » / « il manque ≈ N »).
  8. **Anti-doublon de contact** : getCampaigns renvoie le dernier envoi par cible TOUTES campagnes confondues → ⚠ « déjà contactée le … » sur le picker et les items (fenêtre 6 semaines).
  9. **Modèles de pitch réutilisables** : PromoTemplateModel (max 20), « 💾 Sauver comme modèle » depuis le panneau d'édition, « Partir d'un modèle » sur les cibles sans pitch, gestionnaire avec suppression.
  Fichiers ajoutés : services/promoReminderService.js, utils/pdfOneSheet.js, models/PromoTemplateModel.js ; modifiés : promoController/promoRoutes/bookingController (calendrier)/server.js, PromoCampaignModel (followUpNotifiedAt), SocialAccountModel (goal), écran + slice + locales (2106 = 2106) + Calendar.scss. Build « Compiled successfully ».
- **Itération 2 (questions du propriétaire : destinataires, objectifs multiples, annuaire privé)** :
  - **Objectifs de campagne** : chaque campagne choisit son but — 🎵 promouvoir un son, 📇 plaquette de booking (le pitch devient une mini-plaquette : valeur pour LEUR public, formats de sets, tarif indicatif, **lien EPK inclus automatiquement**), 📰 presse/interview (angle éditorial), 🎧 placement playlist (pitch 80-120 mots calibré curateurs). Le prompt IA change entièrement selon l'objectif ; 2 nouveaux types de cibles : Établissement et Agence de booking.
  - **Cibles privées** : chaque DJ Pro peut créer SES cibles (max 200) — visibles par lui et l'administration uniquement, badge 🔒, CRUD complet depuis l'onglet Outreach ; l'admin voit la portée (Globale / 🔒 utilisateur) dans son annuaire.
  - **Pitch éditable avant envoi** : objet, corps et relance deviennent des champs modifiables (« l'IA prépare, le DJ signe ») — la version éditée est celle envoyée.
- **Tests réalisés** : node --check sur les 8 fichiers backend ; `promo:seed` exécuté (6 cibles créées) ; build CRA « Compiled successfully » ; parité FR/EN 2079 = 2079.
- **Problèmes restant à résoudre** : redémarrer le serveur dev pour charger /api/promo ; générations IA et envoi SMTP à tester en réel par le propriétaire (CLAUDE_KEY + un SMTP perso) ; restes de phase B : rappels hebdo de relevé et objectifs chiffrés ; phase C (APIs Meta/TikTok) reportée.

## 2026-12-30 — Administration v2 : file « À traiter », badges sidebar, verrou de rôle, durcissement (DEC-080)

- **Phase concernée** : PHASE 3/4 — demande du propriétaire (« améliorer considérablement l'administration, colonne vertébrale de DeckLab »).
- **Fonctionnalités ajoutées** :
  - **File « À traiter »** en tête du dashboard : cartes alerte cliquables (signalements, revendications, ressources proposées, liens morts, fiches à publier) ou message « ✅ Rien à traiter » — alimentée par un helper backend partagé.
  - **Badges temps réel sur la sidebar admin** : `GET /api/admin/pending` (endpoint léger, poll 60 s) → pastilles magenta sur Signalements, Revendications, Ressources, Établissements.
- **Corrections (audit du 2026-12-30)** :
  - **Verrou de rôle au niveau des routes** : un modérateur qui tape /admin/users ou /admin/settings dans l'URL est redirigé vers sa file (la restriction n'existait que dans la sidebar — faille M3).
  - **Liste utilisateurs durcie** : exclusion des sessions (jti vivants), des hashes de tokens de vérification/reset et des champs volumineux (recherches sauvegardées, disponibilités, gamify, préférences) + `.lean()` (faille #16).
- **Fichiers concernés** : backend : controllers/adminController.js, routes/adminRoutes.js ; frontend : components/Admin/{AdminLayout.jsx,AdminLayout.scss}, screens/admin/AdminDashboardScreen.jsx, slices/adminApiSlice.js, locales FR/EN (admin.todo.*).
- **Tests réalisés** : node --check backend OK ; build CRA « Compiled successfully » ; parité FR/EN 1946 = 1946.
- **Problèmes restant à résoudre** : à vérifier en navigateur avec le compte superadmin (la session de test du navigateur est sur un compte démo DJ) ; prochains chantiers admin proposés : pagination réelle des paiements (limite 200 actuelle), recherche globale admin, page « À traiter » dédiée si le volume grossit.

## 2026-12-30 — Header minimaliste : burger à toutes les tailles, barre d'icônes, déconnexion en icône

- **Phase concernée** : Transverse — demande du propriétaire (« un burger même pour les grands écrans… on laisse juste le logo, la loupe, le sélecteur de langue ; le reste dans le burger ; déconnexion juste un icône »).
- **Modifications** :
  - **Barre minimale à toutes les tailles** : logo · loupe (recherche globale) · FR/EN · icônes rapides (notifications avec badge, messages, communauté, profil, **déconnexion en icône seule** avec title/aria) · burger. Sous 768 px, seuls loupe + langue + notifications + burger restent (le reste vit dans le panneau) — la barre ne déborde jamais.
  - **Panneau burger universel** : toute la navigation (Blog, Academy, Outils, Ressources, DJ Map, Booking, DJs, Établissements, Offres) + liens de rôle (admin/pro) + profil & déconnexion (icône) + connexion/inscription pour les visiteurs. Plein écran en mobile, **tiroir ancré à droite (400 px, ombre portée)** en desktop.
  - Au passage : la double-render des actions du header (relevée à l'audit) disparaît, les aria-labels codés en dur passent par i18n (header.*), le logout ne lève plus de rejection non gérée (catch ajouté), et la devise du blog ne mentionne plus les « techniques de mix » (règle éditoriale DEC-079).
- **Fichiers concernés** : frontend : components/layout/Header/{Header.jsx,Header.scss}, locales FR/EN (header.*, blog.desc).
- **Tests réalisés** : build CRA « Compiled successfully » ; parité FR/EN 1939 = 1939 ; vérifié en navigateur (localhost:3000) — barre minimale et tiroir droit avec tous les liens, profil et icône de déconnexion, capture validée.
- **Problèmes restant à résoudre** : aucun.

## 2026-12-30 — Ressources v3 : vérificateur de liens, collections, ressource de la semaine, passerelle blog, header (DEC-078)

- **Phase concernée** : PHASE 4 — validation propriétaire des 5 améliorations proposées (« oui fait tout ça parfait ») + « accessible depuis le header ».
- **Fonctionnalités ajoutées** :
  - **Vérificateur automatique de liens** : services/linkCheckService.js — passage hebdomadaire (planifié dans server.js, premier passage 10 min après démarrage), HEAD avec repli GET, timeout 10 s, 600 ms entre requêtes ; prudent sur les faux positifs (seuls 404/410 et erreurs réseau condamnent — pas les 403/429 anti-bot) ; résultat stocké dans `lastCheck` ; drapeau « 💀 auto » dans la table admin + bouton « 🔎 Vérifier les liens » (déclenchement manuel, journalisé).
  - **Collections éditoriales** : modèle ResourceCollectionModel (noms/desc FR-EN, slug, ordre, publiée, ≤30 ressources ordonnées), CRUD admin (onglet Collections avec sélecteur de ressources filtrable), cartes 📦 au-dessus des filtres côté abonnés, vue collection dédiée avec retour. Deux collections seedées : « Kit du débutant » et « Spécial mashup ».
  - **⭐ Ressource de la semaine** : champ `isPick` (unique — épingler désépingle la précédente), bouton ⭐ admin, carte héro en tête de la bibliothèque ; Voclr.it initialisée par le seed.
  - **Passerelle blog → Ressources** : endpoint public `GET /api/resources/teaser` (optionalAuth) — la ressource de la semaine + 2 plus cliquées ; encart « 🧰 La boîte à outils du DJ » dans le rail des articles : liens cliquables pour les abonnés, **titres verrouillés 🔒 + CTA offres pour les visiteurs** (tunnel d'abonnement).
  - **Tri « Favoris »** : compteur `favoritesCount` dénormalisé (maintenu au toggle), tri serveur, chip ❤ côté abonnés.
  - **Header** : lien « Ressources » ajouté à la navigation principale.
- **Fichiers concernés** : backend : models/{ResourceLink,ResourceCollection}Model.js, services/linkCheckService.js (nouveau), controllers/resourceController.js, routes/resourceRoutes.js, server.js, scripts/seedResourceTags.js ; frontend : screens/resources/*, screens/admin/AdminResourcesScreen.jsx, screens/blog/{ArticleScreen.jsx,Blog.scss}, components/layout/Header/Header.jsx, slices/{apiSlice,resourcesApiSlice}.js, locales FR/EN.
- **Tests réalisés** : node --check backend OK ; seed exécuté (2 collections créées, ⭐ Voclr.it) ; build CRA « Compiled successfully » ; parité FR/EN 1934 = 1934.
- **Problèmes restant à résoudre** : le vérificateur tourne dans le process serveur (contrainte single-instance existante) ; premier passage réel à observer dans les logs (`[linkCheck]`).

## 2026-12-30 — Développement du module Ressources : bibliothèque réelle, favoris, liens morts (DEC-078)

- **Phase concernée** : PHASE 4 — demande du propriétaire (« il faut développer la partie ressources !! », espace distinct du blog confirmé).
- **Fonctionnalités ajoutées** :
  - **Bibliothèque de départ réelle** : 30 ressources de référence du monde DJ seedées (rekordbox/Pioneer DJ, Serato, DMC World, DJ Angelo, Studio Scratches, Mixed In Key, Splice, Loopmasters, EDMProd, Point Blank, Beatport, Bandcamp, Traxsource, Juno, FMA, SoundCloud, Voclr.it, Acapellas4U, ccMixter, DJcity, BPM Supreme, DJ TechTools, DJWORX, Crossfader, Digital DJ Tips, Resident Advisor, Tsugi, Mixmag…) — descriptions FR, badges mappés, upsert par URL dans `resources:seed` (jamais d'écrasement).
  - **Favoris « Ma sélection »** : cœur sur chaque carte (compteur global), filtre « Ma sélection », champ `favoritedBy` indexé + toggle `POST /links/:id/favorite`.
  - **Signalement de lien mort** : bouton discret ⚠ sur les cartes (confirmation + dédoublonné par utilisateur via `brokenBy`), drapeau « ⚠ N » dans la table admin, compteur remis à zéro quand l'admin corrige l'URL.
  - **Identité visuelle des liens** : favicon du domaine sur chaque carte (service favicons Google, masqué si indisponible), en-tête carte réorganisé.
  - **Compteur de ressources par thème** dans les chips de filtre (agrégé dans /meta).
- **Fichiers concernés** : backend : models/ResourceLinkModel.js, controllers/resourceController.js, routes/resourceRoutes.js, scripts/seedResourceTags.js ; frontend : screens/resources/{ResourcesScreen.jsx,Resources.scss}, screens/admin/AdminResourcesScreen.jsx, slices/resourcesApiSlice.js, locales FR/EN.
- **Tests réalisés** : node --check backend OK ; `resources:seed` exécuté (16 thèmes/badges + 30 ressources créés en base) ; build CRA « Compiled successfully » ; parité FR/EN 1917 = 1917.
- **Problèmes restant à résoudre** : les favicons passent par le service public de Google (pas d'appel serveur, image seulement) — à remplacer par un cache local si on veut zéro dépendance externe ; vérification automatique des liens morts (cron HEAD) notée en idée.

## 2026-12-30 — Module Ressources (DEC-078) + blog en mode média (DEC-079)

- **Phase concernée** : PHASE 4 — demandes du propriétaire (« module ressources… seuls les comptes payants » puis « blog… mode article de journaux partageable »), arbitrages validés par questions/réponses (accès = tout abonnement actif ; propositions = payants ; badges prédéfinis admin ; module séparé de Discovery).
- **Fonctionnalités ajoutées** :
  - **Module Ressources `/resources`** (abonnés uniquement) : bibliothèque de liens classés par thèmes (tutos Rekordbox/Serato, scratch, sites de musique, mashups…) avec badges colorés filtrables, recherche, tri récents/populaires, pagination, compteur de clics ; les abonnés proposent (max 5 en attente), un admin valide avant publication, l'auteur est notifié du verdict (motif de refus visible) ; portes connexion/abonnement avec checklist et CTA offres.
  - **Admin `/admin/resources`** : file de modération (publier/refuser avec motif), CRUD des ressources, onglet Thèmes & badges (noms FR/EN, slug, couleur, ordre ; thème utilisé protégé, badge retiré des ressources à sa suppression), compteurs par statut, AdminLog sur toutes les actions, notification des admins à chaque proposition.
  - **Seed** : `npm run resources:seed` — 9 thèmes + 7 badges de départ (upsert sans écrasement).
  - **Blog média (DEC-079)** : composant ShareBar (Facebook, X, WhatsApp, LinkedIn, Telegram, copie, partage natif mobile) ; article façon presse — chapo, « Par X · date · N min de lecture », partage tête + fin, « À lire aussi » (même catégorie), encart d'inscription pour visiteurs ; `og:type article` serveur (cartes OG déjà en place). Blog toujours gratuit.
  - **Maquette journal (itération propriétaire)** : manchette datée à filets doubles, rubriques façon presse, une + colonne de brèves, « Le reste de l'édition » en colonnes à filets, lettrine. Markdown enrichi sans HTML brut : `![video](lien YouTube/Vimeo)` → lecteur intégré ; `![légende|left/right/center](url)` → images flottées avec texte autour + légende.
  - **Visuels & lisibilité (itération « vrai journal »)** : 12 visuels SVG originaux charte Néon Club (9 couvertures d'articles thématiques + schéma config Elfigo + carte-citation Solomun + carte générique DeckLab), tous frappés du bandeau « DECKLAB — LE MÉDIA DES DJs » ; rasterisés en PNG 1200×675 (via navigateur) car **Facebook/X refusent le SVG en og:image** ; seoService : og:image bascule .svg→.png, image DeckLab par défaut sur toutes les pages, og:image:width/height + twitter:title/description/image ; illustrations insérées dans les articles (schéma 4 CDJ flotté à droite chez Elfigo, carte-citation centrée chez Solomun) ; le seed possède désormais ses 9 slugs (rafraîchit contenu/covers à chaque exécution). Lisibilité : corps d'article plus clair et plus grand (1,13 rem, interligne 1,85), intertitres à filet violet, **grand écran = colonne de lecture + rail latéral sticky** (À lire aussi avec vignettes + encart inscription) sur 1280 px de large ; liste : images en tête des cartes, titres plus grands, survols.
  - **Features presse (itération « comme un vrai journal »)** : barre de progression de lecture (fixée en haut d'article) ; ticker « ⚡ Dernière minute » défilant en continu sous les rubriques (pause au survol, fondu latéral) ; bloc « 🔥 Les plus lus » classé 1-5 à gros numéros dégradés (tri réel par vues — `?sort=views` ajouté à GET /api/blog) ; sommaire automatique numéroté dans le rail (ancres générées depuis les intertitres `##`, scroll-margin sous le header) ; navigation article précédent/suivant en fin de lecture ; temps de lecture calculé serveur (~200 mots/min) affiché sur toutes les cartes et la une ; compteur « N lectures » dans la signature (à partir de 20) ; citations rendues en exergues de presse (fond violet, grand guillemet).
  - **Itération « oui améliore !! »** : ① encart newsletter pleine largeur au milieu de la une (réutilise l'inscription du footer, source « blog ») ; ② **archives mensuelles** — sélecteur « Archives » dans la barre de rubriques (GET /api/blog/archives agrégé + filtre ?month=AAAA-MM), bandeau « Édition de {mois} » avec retour à l'édition du jour ; ③ **La sélection de la rédaction** — champ `isFeatured` sur Article, épingle ★/☆ dans la table admin (hint traduit), filtre ?featured=1, rangée horizontale à défilement doux sous le ticker ; 3 articles épinglés au lancement via le seed (Elfigo, Solomun, scratch). Vérifié en base : 3 épinglés, archives 2026-12 (10).
  - **9 vrais articles bilingues seedés** (`npm run blog:seed`, upsert, auteur = premier superadmin) : portrait d'Elfigo (faits vérifiés web, 2 vidéos YouTube intégrées), clash John Summit/Charli xcx (Grammys 2027), message IA de Solomun (Christmas in Bed 2026), Rekordbox vs Serato, cachet, première date, histoire du scratch, checklist USB, audition. Règle éditoriale : pas d'articles de technique de mix au blog (→ Academy, décision propriétaire) — l'article stems retiré du seed, pas de catégorie « techniques ».
- **Fichiers concernés** : backend : models/{ResourceLink,ResourceTag}Model.js (nouveaux), controllers/resourceController.js (nouveau), routes/resourceRoutes.js (nouveau), scripts/{seedResourceTags,seedArticles}.js (nouveaux), server.js, services/seoService.js ; frontend : screens/resources/* (nouveaux), screens/admin/AdminResourcesScreen.jsx (nouveau), components/common/ShareBar/* (nouveaux), screens/blog/{BlogScreen,ArticleScreen}.jsx, Blog.scss, slices/{apiSlice,resourcesApiSlice}.js, components/Admin/AdminLayout.jsx, components/layout/Footer/Footer.jsx, index.js, locales FR/EN ; package.json (resources:seed, blog:seed).
- **Corrections** :
  - **Nettoyage éditorial exécuté en base** : l'article « Mix harmonique : maîtriser la roue de Camelot » dépublié (brouillon, réversible dans l'admin) et la rubrique « Techniques de mix » supprimée — le blog ne contient plus de technique de mix (→ Academy). Le nettoyage est intégré à `blog:seed` (motifs techni/harmoni/camelot) et rejouera à chaque exécution.
  - **Connexion Atlas impossible depuis le poste (querySrv ECONNREFUSED)** : le DNS de la box (`my.router`) refuse les requêtes SRV du resolver Node alors que nslookup passe. Correctif : variable `DNS_SERVERS` (ex. 8.8.8.8,1.1.1.1) lue par loadEnv.js et appliquée à tout le process (serveur + scripts) ; activée dans le .env local, documentée dans exemple.env. Diagnostic vérifié : resolveSrv échec via box, OK via DNS publics.
- **Tests réalisés** : node --check sur les 7 fichiers backend ; build CRA production OK ; parité FR/EN vérifiée (1897 = 1897 clés) ; `blog:seed` exécuté avec succès (9 articles créés, 1 dépublié, 1 rubrique retirée) ; état final vérifié en base : 10 articles publiés, Elfigo en une, rubriques sans « Techniques de mix ».
- **Problèmes restant à résoudre** : parcours à valider en navigateur par le propriétaire (seed, proposition → validation → publication) ; les cartes de partage OG ne sont visibles qu'en production (injection seoService) et nécessitent une URL publique pour être testées sur Facebook/X.

## 2026-12-30 — Recentrage des DJ Tools face à Rekordbox/Serato (DEC-077)

- **Phase concernée** : Transverse — analyse produit demandée puis validée par le propriétaire (« oui fait tout ça »).
- **Fonctionnalités ajoutées** :
  - **Pont Analyseur → AI Set Builder** : bouton « Construire un set avec ces titres » dans l'Analyseur de bibliothèque (/tools/library) et le Music Library Manager (/library) dès que ≥ 2 titres ont BPM + clé ; le Set Builder se pré-remplit via location.state (format titre ; BPM ; clé).
  - **Export Rekordbox XML** depuis le Library Manager : format DJ_PLAYLISTS (collection + playlist « DeckLab »), tonalité convertie Camelot → notation classique, Location file://localhost/ construite avec un champ « dossier parent » (le navigateur ne connaît que les chemins relatifs ; sans chemin, Rekordbox demande de relocaliser).
- **Modifications** :
  - **Retrait** : Normalisation (/tools/normalize → redirection /tools) — redondante avec l'auto-gain et contre-productive (casse beatgrids/cues).
  - **Fusion** : Détection de BPM, Détection de clé, Génération de playlists → absorbées par l'Analyseur de bibliothèque ; anciennes URLs redirigées vers /tools/library ; 4 écrans supprimés, cartes du hub et entrées de la recherche globale retirées, clés de traduction purgées (tools.playlist réduit aux 3 clés encore utilisées par le Set Builder).
  - **Repositionnement** (textes FR/EN) : Stems → préparation de mashups/edits/acapellas ; Sampler → pads/finger drumming ; sous-titre du hub Tools → « en complément de votre logiciel DJ (Rekordbox, Serato…), pas en remplacement ».
- **Fichiers concernés** : frontend : index.js (4 redirections, import Navigate), screens/tools/{NormalizeTool,PlaylistTool,BpmDetectTool,KeyDetectTool}.jsx (supprimés), ToolsScreen.jsx, LibraryTool.jsx, screens/library/LibraryManagerScreen.jsx, screens/ai/SetBuilderScreen.jsx, components/common/GlobalSearch/GlobalSearch.jsx, locales/{fr,en}.json ; docs : DECISIONS.md (DEC-077), ROADMAP.md.
- **Tests réalisés** : build CRA production OK (exit 0) ; parsing + parité FR/EN vérifiés (1829 = 1829 clés) ; grep de contrôle : zéro référence restante aux écrans et clés supprimés.
- **Problèmes restant à résoudre** : l'export Rekordbox XML reste à valider par un import réel dans Rekordbox par le propriétaire ; export Serato crates reporté à l'app desktop (§4.3).

## 2026-12-30 — Retrait des mentions « plateforme en construction / version bêta » de l'interface

- **Phase concernée** : Transverse — demande du propriétaire (« enlève tous les textes où il est écrit que c'est une version de développement, interface comme si nous étions en ligne »).
- **Modifications** :
  - Footer : suppression de la ligne « Plateforme en construction — les modules marqués "à venir" ne sont pas encore disponibles » (clé `footer.legal` retirée des deux locales + `<p>` retiré de Footer.jsx).
  - AI Set Builder : « Version bêta : 10 générations par jour… » → « 10 générations par jour et par compte. » (clé `setbuilder.quota`, FR/EN).
  - Suppression de la clé morte `hero.note` (« La plateforme est en construction… ») — non référencée dans le code.
  - Les badges « à venir » (SoonBadge) sur les modules réellement indisponibles sont conservés, conformément à CLAUDE.md §11 / DEC-006 (honnêteté du contenu public).
- **Fichiers concernés** : frontend/src/components/layout/Footer/Footer.jsx, frontend/src/locales/fr.json, frontend/src/locales/en.json.
- **Tests réalisés** : parsing JSON des deux locales OK ; parité FR/EN vérifiée (1858 clés = 1858 clés, zéro dérive) ; grep de contrôle sans aucune occurrence restante (« en construction », « bêta », « version de test », etc.).
- **Problèmes restant à résoudre** : aucun.

## 2026-12-23 — DJ Academy pack 2 : 5 formations, 40 leçons, 120 questions de QCM (DEC-076)

- **Phase concernée** : PHASE 4 — demande du propriétaire (« écris pleins de leçons pour la DJ Academy », seed immédiat).
- **Fonctionnalités ajoutées** : 5 formations originales publiées — Effets (8 leçons, 109 min), Préparer sa musique comme un pro (8 leçons, 106 min), Stems & Live Remix (8 leçons, 114 min), Performance pads & finger drumming (8 leçons), Vivre du DJing (8 leçons). Chaque leçon : contenu pédagogique complet en markdown + exercice pratique + 3 questions de QCM avec explications. Renvois croisés vers les modules DeckLab (Library Manager, Mix Analyzer, calculateur de cachet, métronome, booking, fiches co-signées).
- **Fichiers concernés** : backend/data/{coursEffets,coursPreparation,coursStems,coursFingerDrumming,coursCarriere}.js (nouveaux), backend/scripts/seedCoursesPack2.js (nouveau), package.json (script academy:seed:pack2).
- **Tests réalisés** : node --check sur les 6 fichiers ; seed exécuté (5 cours créés, 0 écrasés) ; vérifié en navigateur — catalogue /academy affichant les nouveaux cours (niveaux, durées, QCM) et page cours Effets complète (programme 8 leçons, verrouillage progressif, 24 questions).
- **Problèmes restant à résoudre** : aucun. L'Academy compte désormais 15 formations publiées.

## 2026-12-23 — Pages « En savoir plus » des 7 modules + Music Library Manager web (DEC-075)

- **Phase concernée** : PHASE 4 — demandes du propriétaire (pages détaillées « très bien designées » par section de l'accueil, puis le module Library Manager).
- **Fonctionnalités ajoutées** :
  - **Pages modules `/features/:key`** : écran gabarit (hero orbe lumineuse + accent par module, 3 bénéfices, 3 étapes, détail des offres, CTA + module suivant), config `featurePages.js`, contenus FR/EN complets pour les 7 modules ; cartes de la vitrine accueil → « En savoir plus » vers ces pages ; meta SEO + sitemap.
  - **Music Library Manager `/library`** (DJ Plus/Pro) : parseur ID3 maison (`utils/id3.js` — v2.2/2.3/2.4 + v1, encodages latin1/UTF-16/UTF-8, testé), scan local jusqu'à 2 000 fichiers (tags, doublons exacts par empreinte SHA-256, doublons par nom, suspects), analyse audio optionnelle (BPM/clé/durée, 300 max, illisibles détectés), tableau de bord + 4 onglets, exports CSV / M3U8 / script .bat de renommage. 100 % local, badge affiché. Module « live » : accueil, footer, page feature.
  - Utilitaires globalisés dans `_shared.scss` (dl-stat, dl-filepicker) — suite de la correction code-splitting.
- **Fichiers concernés** : frontend : config/featurePages.js, screens/features/* (nouveaux), screens/library/* (nouveaux), utils/id3.js (nouveau), config/homeModules.js (library live), ShowcaseSection.jsx/.scss, Footer.jsx, index.js (routes /features/:key, /library), styles/_shared.scss, locales FR/EN (feature.*, libman.*) ; backend : services/seoService.js (FEATURE_META + sitemap).
- **Tests réalisés** : builds OK (warning no-loop-func corrigé) ; parseur ID3 validé en Node sur un MP3 synthétique (tags lus, suggestion « DJ Nova - Night Drive.mp3 », empreinte) ; vérifié en navigateur — /features/library (hero orbe magenta, chips, CTA) et /library (porte DJ Pro OK, zone de sélection, badge local).
- **Problèmes restant à résoudre** : tags FLAC/M4A, renommage direct sur disque et surveillance de dossiers = périmètre de la future app desktop (§4.3), tracé dans DEC-075. L'analyse sur une vraie grosse bibliothèque reste à tester par le propriétaire.

## 2026-12-23 — Lot IDEA-032 → 039 : SOS DJ, fiches co-signées, rider, widgets, DJ du mois, open decks, Radio, guide pro + facture PDF jointe (DEC-074)

- **Phase concernée** : PHASE 4 — validation « fait les IDEA-032 a 039 » + « facture en pièce jointe avec un joli PDF » + correction d'accroche accueil.
- **Fonctionnalités ajoutées** :
  - **Facture PDF maison** : utils/pdfInvoice.js (PDF A4 écrit octet par octet, zéro dépendance — wordmark, bandeau néon, lignes prorata/remise, total, sandbox, FR/EN) ; jointe au reçu e-mail (lien supprimé des gabarits) ; `GET /api/payments/invoice/:ref/pdf` + bouton « Télécharger le PDF » sur la facture web ; sendEmail accepte les pièces jointes.
  - **SOS DJ** : Gig.isSos, alerte immédiate des DJs publics de la ville à la création, badge 🆘 + tri en tête + filtre booking, compteur réel « soirées sauvées », case + explication au formulaire pro.
  - **Fiches co-signées** : Application.report (djConfirmedAt/proConfirmedAt/highlights/tracklist/attendance), PUT /api/gigs/applications/:id/report (chaque partie, après la date), notification à la co-signature, boutons côté DJ (Mes candidatures) et pro (candidatures de l'offre), section « Dates vérifiées » sur le profil public.
  - **Rider intelligent** : utils/gearCompat.js (taxonomie mots-clés), encart ✅/⚠️ sur le détail d'offre, annoncé comme estimation.
  - **Widgets** : routes /embed/dj/:id et /embed/venue/:id (HTML autonome charte, marque DeckLab), snippets iframe copiables (profil pro + fiche établissement).
  - **DJs du mois** : podium par ville sur /scene/:pays/:ville (activité réelle 30 j : dates acceptées ×50, publications ×5, départage XP).
  - **Open decks** : Gig.isOpenDecks (budget forcé 0, niveau débutant), badge 🎚, filtre, mention « non rémunéré » explicite.
  - **DeckLab Radio** : GET /api/radio (entrées concours par votes + démos des profils publics, dédupliquées) + écran /radio (lecteur intégré, file d'attente, précédent/suivant/mélanger).
  - **Guide des établissements** : /guide-etablissements — 4 guides bilingues en accordéon + CTA pro ; liens footer (Radio, Scènes, Guide).
  - **Accroche accueil** : « Ta carrière de DJ / commence ici. » (remplace « Du bedroom au main stage » — retour propriétaire).
- **Fichiers concernés** : backend : utils/{pdfInvoice}.js (nouveau), utils/{sendEmail,emailTemplates}.js, controllers/{payment,booking,user}Controller.js, models/{Gig,Application}Model.js, routes/{gig,payment,scene}Routes.js, routes/{radio,embed}Routes.js (nouveaux), server.js, scripts/seedDemo.js (offres SOS/open decks + fiche co-signée) ; frontend : utils/gearCompat.js, screens/{radio,proguide}/* (nouveaux), screens/booking/{BookingScreen,GigScreen,DjProfileScreen}.jsx, screens/pro/{ProGigsScreen,ProVenuesScreen}.jsx, screens/auth/ProfileScreen.jsx, screens/scene/SceneCityScreen.jsx, screens/payments/InvoiceScreen.jsx, slices/bookingApiSlice.js, index.js (routes), Footer, locales FR/EN.
- **Tests réalisés** : builds OK ; PDF généré et relu (rendu propre, accents/€/tirets corrects) ; vérifié en navigateur — booking (SOS en tête + badges + filtres), /radio (lecteur + file de 4 mixes), /guide-etablissements, profil DJ Nova (« Dates vérifiées (1) » avec la fiche co-signée démo) ; **e-mail de reçu avec facture PDF jointe envoyé au propriétaire** ([TEST PJ]).
- **Problèmes restant à résoudre** : descopés tracés dans DEC-074 (photos de fiche co-signée, affichage côté établissement, badge profil DJ du mois, encart newsletter, vote 🔥 radio).

## 2026-12-23 — Lot IDEA-047 → 054 : comparatif, parrainage, prorata, relances, erreurs bilingues, pages villes, reçus (DEC-073)

- **Phase concernée** : PHASE 4 — validation « fait tout IDEA-047 a 054 ».
- **Fonctionnalités ajoutées** :
  - **Comparatif /pricing** : tableau ✓/— par univers (paliers cumulatifs), généré depuis la config des offres.
  - **Parrainage** : UserModel (referralCode unique, referredBy à vie, referralCreditDays, referralRewardedAt, referralDiscountUsed), referralService (config admin referral.months/percentOff — amorcées, code DJ-XXXXXX, récompense au 1er paiement du filleul), capture ?ref= à l'inscription, remise filleul au checkout (non cumulable promo), consommation des jours offerts à l'activation, panneau Parrainage sur le profil (copie du lien).
  - **Prorata** : au checkout, upgrade d'offre active = remise du temps restant (payment.prorationEur, plafonnée à prix-1 €) ; downgrade refusé avec date d'échéance ; activation d'un changement d'offre repart de maintenant ; lignes dédiées sur la facture.
  - **Relance abandons** : scheduler 6 h — paiement d'abonnement pending > 24 h (< 7 j) → e-mail unique gabarit Néon Club (+ code promo optionnel abandon.promoCode), drapeau abandonReminded.
  - **Erreurs bilingues** : en-tête x-lang (apiSlice), errorTranslations.js (~70 messages + motifs dynamiques), traduction dans errorHandler. Couverture partielle assumée.
  - **Pages villes** : /api/scene (+ /:pays/:ville), écrans /scene et /scene/:pays/:ville (lieux → carte, offres → booking, DJs → profils), meta SEO serveur + sitemap (300 villes max), lien footer.
  - **Reçus** : e-mail automatique à l'encaissement (abonnements — lien facture, montant XPF/EUR, n° de facture) ; facture enrichie (prorata, remise parrainage, 30 j/12 mois).
  - **PWA (IDEA-051)** : constat déjà livrée (DEC-041) — aucune action.
- **Fichiers concernés** : backend : services/{referral,subscription}Service.js, utils/{errorTranslations,emailTemplates}.js, middleware/errorMiddleware.js, controllers/{payment,user}Controller.js, models/{User,Payment}Model.js, routes/{user,scene}Routes.js + server.js, services/seoService.js ; frontend : slices/apiSlice.js (x-lang), screens/pricing/PricingScreen.jsx (+CompareTable) + Pricing.scss, screens/scene/* (nouveaux), components/referral/* (nouveaux), screens/auth/{RegisterScreen,ProfileScreen}.jsx, screens/payments/InvoiceScreen.jsx, Footer, styles/_shared.scss (avatar), locales FR/EN.
- **Tests réalisés** : node --check backend OK, build production OK, /scene et /scene/Nouvelle-Calédonie/Nouméa vérifiés en navigateur (4 lieux, 2 offres, 1 DJ) ; **8 e-mails de test envoyés** à l'adresse du propriétaire (verify, reset, loginAlert, renewal, subExpired, reçu, abandon, bienvenue newsletter) ; 2 factures démo créées (compte superadmin, sandbox).
- **Problèmes restant à résoudre** : dictionnaire d'erreurs EN à enrichir au fil de l'eau ; IDEA-055 (tips Live Requests, option à la création de soirée) consignée — EN ATTENTE des arbitrages propriétaire sur le flux d'argent (qui encaisse, commission, remboursement).

## 2026-12-23 — Taux USD configurable, styles globaux réparés (régression code-splitting), démo marketplace/crew

- **Phase concernée** : PHASE 4 — retours propriétaire (taux configurable en admin ; « les dropdowns de /market et la recherche header ne sont pas stylés » ; « je veux des données de démo partout »).
- **Fonctionnalités ajoutées** :
  - **Taux EUR→USD configurable** : clé `pricing.usdPerEur` (Administration → Paramètres, amorcée à 1.08 avec description), servie par `/api/config`, utilisée par /pricing et le teaser accueil (repli 1.08).
  - **Réparation design systémique** : le code-splitting (DEC-070) découpait le CSS par écran — les classes partagées (.dl-pill, .dl-bell, .dl-admin-page__toolbar/table, .dl-admin-form, .dl-blog__filter, .dl-profile__tabs, .dl-tool__*, .dl-auth__success/error) n'étaient chargées que si on avait visité l'écran qui les définit (d'où /market et icônes header « nus »). Création de `styles/_shared.scss` chargé globalement + **base sombre globale pour TOUS les input/select/textarea** (flèche de select personnalisée violette, options sombres, focus violet) + `color-scheme: dark` (widgets natifs sombres).
  - **Démo enrichie** : 6 annonces marketplace réalistes (préfixe [DÉMO], dont 1 vendue) + crew « Pacific Beats Crew » (Léa + Marco, demande de Kevin en attente) dans `npm run demo:seed`, purge correspondante dans demo:destroy.
- **Fichiers concernés** : backend : routes/configRoutes.js, scripts/seedDemo.js ; frontend : styles/_shared.scss (nouveau), index.scss, constants.js (formatPrice à taux paramétrable), screens/pricing/PricingScreen.jsx, screens/HomeScreen/sections/PricingSection.jsx.
- **Tests réalisés** : build OK ; /market vérifié en navigateur (onglets pilules, recherche/select/prix stylés charte, 6 annonces affichées avec prix/catégorie/état/ville, icônes header rondes) ; seed exécuté avec succès.
- **Problèmes restant à résoudre** : 8 nouvelles propositions consignées (IDEA-047 → 054, À étudier) — aucune n'est développée sans validation.

## 2026-12-23 — Page /pricing, paiement annuel, devise localisée, offres personnalisables, polish accueil (DEC-072)

- **Phase concernée** : PHASE 4 — retours du propriétaire sur l'accueil et les offres (« teaser à partir de … XPF », « découvrir les plans », annuel avec mois offerts, DJ/clubs séparés, « type awwwards », devise selon la localisation, créer d'autres plans depuis l'admin).
- **Fonctionnalités ajoutées** :
  - **Page `/pricing`** : bascule Mensuel/Annuel (badge « jusqu'à X mois offerts »), sections séparées DJs (#dj) / Établissements (#pro), sélecteur de devise XPF/€/$ (détection par fuseau horaire : Nouméa → XPF, Europe → EUR, sinon USD ; choix mémorisé), sous-ligne honnête « débité X XPF » quand la devise affichée n'est pas le XPF, essai gratuit + code promo déplacés ici. Tous les liens (header, hero, upsells, e-mails de relance) pointent vers /pricing.
  - **Paiement annuel** : `yearlyFreeMonths` par offre (0-3, défaut 2, éditable en admin), prix annuel calculé serveur (mensuel × (12 − n)), `billing` sur le paiement, abonnement +365 j à l'encaissement.
  - **Teaser accueil** : deux blocs DJ / Établissements (« à partir de … /mois » en devise locale, « offre gratuite incluse », mois offerts), boutons « En savoir plus », CTA « Découvrir les offres », lien texte vers le détail ; disclaimer réécrit (débit en XPF, parité fixe).
  - **Admin offres** : création d'offres personnalisées (clé libre, public dj/venue, noms/accroches/fonctionnalités bilingues, tarif, mois offerts), suppression des offres personnalisées (protégée : jamais les 6 de base ni une offre avec abonnés actifs), champ « mois offerts » sur l'éditeur existant.
  - **Polish « awwwards »** : composant `Reveal` (IntersectionObserver maison, `prefers-reduced-motion` respecté) appliqué aux sections de l'accueil et aux cartes de /pricing.
- **Fichiers concernés** : backend : models/{Plan,Payment}Model.js, controllers/{payment,plan}Controller.js, routes/adminRoutes.js, services/subscriptionService.js ; frontend : screens/pricing/* (nouveau), screens/HomeScreen/sections/PricingSection.* (réécrit en teaser), components/common/Reveal/Reveal.jsx (nouveau), index.scss (.dl-reveal), constants.js (devises), screens/admin/AdminPlansScreen.jsx, slices/plansApiSlice.js, Header, Hero, Dreams/Showcase/Trial (Reveal), locales FR/EN.
- **Tests réalisés** : builds de production OK ; vérifié en navigateur — /pricing (mensuel XPF, annuel 993 XPF/mois équiv. + « facturé 11 921 XPF/an » + 2 mois offerts, sélecteur $ USD → « $10.79, débité 1 192 XPF »), teaser accueil avec les 2 blocs + boutons.
- **Problèmes restant à résoudre** : taux EUR→USD indicatif codé (1,08) — à rendre configurable si besoin ; quotas des offres personnalisées à définir via l'objet quotas (éditeur admin minimal).

## 2026-12-23 — Refonte « vendeuse » de l'accueil + essai gratuit unique par e-mail (DEC-071)

- **Phase concernée** : PHASE 4 — demande du propriétaire (« trop one-page… il faut faire rêver », essai 10 jours, un seul par e-mail).
- **Fonctionnalités ajoutées** :
  - **Accueil refondu** : hero émotionnel (« Du bedroom au main stage », halos animés `prefers-reduced-motion` respecté, marquee de styles musicaux, CTA « Essayer X jours — tout débloqué » avec la durée lue depuis la config serveur) ; section « Ce que DeckLab change pour toi » (3 promesses : apprendre / jouer / rayonner) ; vitrine compacte des 7 modules (ordre CLAUDE.md §11 conservé, badges « à venir » maintenus) ; section essai mise en scène (grand chiffre, 3 garanties honnêtes) ; sections établissements/offres/newsletter/CTA conservées. Aucun chiffre inventé.
  - **Essai unique PAR E-MAIL à vie** : registre `TrialEmail` (hachage SHA-256 de l'e-mail normalisé — minuscules + alias « +tag » retiré — jamais l'adresse en clair), alimenté à l'activation et conservé à la suppression de compte RGPD ; `trialService.js` centralise config (trial.days, défaut 10 — 0 pour désactiver — et trial.plan) et activation ; `startTrial` et `getTrialInfo` rebranchés dessus.
  - **Essai à l'inscription** : case mise en avant sur /register (pré-cochée via `?trial=1`, comptes DJ), intention `trialRequested` stockée, **activation à la vérification de l'e-mail** (message de confirmation adapté) ; refus silencieux → compte gratuit si l'adresse a déjà servi. Expiration J+10 par le pipeline existant (rappels J-7/J-1, bascule gratuit, e-mail).
- **Fichiers concernés** : backend : models/TrialEmailModel.js + services/trialService.js (nouveaux), models/UserModel.js (trialRequested), controllers/userController.js (register + verifyEmail), controllers/paymentController.js, controllers/accountSecurityController.js (registre à la suppression) ; frontend : screens/HomeScreen/HomeScreen.jsx + sections/Hero.jsx/.scss (réécrits), sections/DreamsSection.*, ShowcaseSection.*, TrialSection.* (nouveaux), screens/auth/RegisterScreen.jsx + AuthForm.scss, locales FR/EN (landing.*, auth.register.trial*).
- **Tests réalisés** : build de production OK ; syntaxe backend vérifiée (node --check).
- **Problèmes restant à résoudre** : débit différé par carte à J+10 **non livré** — MobuPay ne fait pas d'empreinte de carte. Dépendance à valider : `stripe` (backend, `npm install stripe` + clés) pour SetupIntent/débit off-session. L'essai reste sans carte en attendant.

## 2026-12-23 — Lot IDEA-040 → 046 : recherche globale, onboarding, agenda, crews, Wrapped, marketplace, polish (DEC-070)

- **Phase concernée** : PHASE 4 — validation « fait tout ca » du propriétaire sur IDEA-040 → 046 (IDEA-032 → 039 restent À étudier).
- **Fonctionnalités ajoutées** :
  - **Recherche globale Ctrl+K** : palette header (débounce 250 ms, navigation clavier, groupes par type), endpoint `GET /api/search` (cours, articles, DJs publics, établissements, offres) + outils matchés côté client.
  - **Onboarding gamifié** : checklist 6 étapes sur données réelles (avatar, profil, leçon, ami, publication, profil public), +50 XP et badge « bien_arrive » à 100 % (unique), affichée profil + communauté, masquée une fois finie.
  - **Agenda DJ `/calendar`** : grille mensuelle maison (lundi en tête), dates acceptées + offres de ses lieux (pro), indisponibilités au clic (200 max), export iCal sans dépendance (`/api/gigs/calendar/export.ics`).
  - **Crews** : collectifs 10 membres max (création payante, 1 crew par personne, demandes validées par le fondateur, départ du fondateur = dissolution), onglet Communauté dédié, **candidature de groupe** aux offres (case au formulaire, badge + membres visibles côté pro).
  - **DeckLab Wrapped `/wrapped`** : rétrospective annuelle sur données réelles (XP, leçons, dates, soirées + demandes, votes concours, publications + j'aime, amis, série) en cartes Néon Club, partage Web Share / copie.
  - **Marketplace occasion `/market`** : annonces matériel (9 catégories, 4 états, 4 photos, 1 active en gratuit), filtres, contact vendeur via messagerie (ouvert à tout connecté), vendu/suppression, signalement.
  - **Pack polish** : codes de secours 2FA (8 × usage unique, affichés une fois, acceptés au login, régénérables) ; code-splitting React.lazy de TOUTES les routes ; favoris + récents des outils ; « Reprendre où j'en étais » + notes par leçon (Academy) ; « Discuter » ouvre la conversation directement ; jauge de complétion du profil pro ; exports CSV admin (utilisateurs/abonnés/paiements, BOM + point-virgule) + sparklines SVG 8 semaines (inscriptions/revenus) ; recherches d'offres sauvegardées avec alertes (5 max).
- **Fichiers concernés** : backend : routes/searchRoutes.js, models/{ListingModel,CrewModel,TrialEmailModel}.js, controllers/{marketController,crewController,exportController}.js (nouveaux) ; controllers/{accountSecurity,user,booking,academy,admin,message}Controller.js, models/{User,Progress,Application}Model.js, routes/{user,gig,gamify,admin,market,crew}Routes.js, middleware/uploadMiddleware.js ; frontend : index.js (lazy), components/common/GlobalSearch/*, components/gamify/OnboardingChecklist.*, components/Admin/Sparkline.jsx, screens/{calendar,market,wrapped}/* (nouveaux), screens/{community/CommunityScreen,booking/BookingScreen,booking/GigScreen,pro/ProGigsScreen,academy/*,tools/ToolsScreen,auth/ProfileScreen,admin/AdminDashboardScreen}.jsx, slices (booking, community, apiSlice tags), locales FR/EN.
- **Tests réalisés** : builds de production OK à chaque palier ; syntaxe backend node --check ; locales JSON validées.
- **Problèmes restant à résoudre** : descopés à revalider — erreurs backend bilingues, presets d'outils serveur, PDF de candidature, dispos datées publiques du profil, export image du Wrapped.

## 2026-12-23 — Carte Mapbox Standard 3D « dusk » + refonte du profil DJ public (DEC-068, DEC-069)

- **Phase concernée** : PHASE 4 — retours du propriétaire (la 3D demandée était le style Standard en dusk, pas l'extrusion maison ; « le profil public c'est pourri »).
- **Modifications** :
  - **DJ Map** (DEC-068) : style **Mapbox Standard** avec `lightPreset: "dusk"` — bâtiments 3D volumétriques natifs, monuments, lampadaires allumés, ciel crépusculaire violet (raccord charte). Couche d'extrusion maison supprimée ; clusters/points dans le slot `top` avec halo émissif ; bascule 3D pilotant inclinaison + `show3dObjects`.
  - **Profil DJ public** (DEC-069) : refonte complète — hero immersif teinté par l'accent du DJ (bannière des plans payants en fond), grand avatar lumineux, badge PRO, accroche, stats réelles (niveau/XP, badges, cours, ancienneté), 2 colonnes (bio + mixes en lecteurs intégrés dont le premier auto-ouvert + vidéos + références | infos booking iconées + réseaux), boutons Ajouter en ami et EPK dans le hero. Nouveau DjProfile.scss dédié.
  - Correctifs : lien de mix démo de DJ Nova remplacé par un lien d'illustration jouable (seeder + base) ; libellé « Mixes de démonstration » propre sur le profil public.
- **Fichiers concernés** : frontend : screens/map/MapScreen.jsx, screens/booking/DjProfileScreen.jsx (réécrit) + DjProfile.scss (nouveau), locales FR/EN (djprofile.*) ; backend : scripts/seedDemo.js.
- **Tests réalisés** : builds de production OK ; vérifié en navigateur — clic sur « Le Néon Club » → vol vers Paris en 3D Standard dusk (bâtiments volumétriques, Seine, lumières), marqueur magenta lumineux, bouton Itinéraire ; profil DJ Nova : hero cyan personnalisé, stats, lecteur YouTube jouable, colonne booking.
- **Problèmes restant à résoudre** : aucun connu. 8 idées innovantes consignées (IDEA-032 → 039, À étudier) en réponse à la demande de propositions.

## 2026-12-23 — Communauté v2 pleine largeur + e-mails pro charte Néon Club (DEC-066, DEC-067)

- **Phase concernée** : PHASE 4 — retours du propriétaire (largeur perdue sur /community, « vraiment réseau social complet », « beaux mails pro charte » avec modèles et émojis).
- **Fonctionnalités ajoutées** :
  - **Communauté v2** (DEC-066) : mise en page PLEINE LARGEUR 3 colonnes (carte profil + quota/badge payant + liens | composer + filtres + fil | demandes reçues en un clic + suggestions d'amis par XP) ; **commentaires** (bulles, suppression, repli >2, notification à l'auteur, 200 max) ; **photos dans les publications** (upload 4 Mo avec prévisualisation, chemin validé serveur) ; **lecteur de mix intégré dans le fil** (liens SoundCloud/Mixcloud/YouTube joués sur place) ; **filtres du fil** Tout/Amis/Public/Mes publications (serveur) ; **suggestions d'amis**.
  - **E-mails pro** (DEC-067) : gabarit unique charte Néon Club (`emailLayout.js` — wordmark, barre néon dégradée, carte sombre, bouton violet, compatible clients mail) appliqué à TOUS les e-mails automatiques + campagnes ; e-mail de bienvenue newsletter redessiné (bug `<\h2>` EN corrigé) ; **4 modèles de campagne** (Annonce, Nouveautés, Promo, Événement — header/footer automatiques) ; **palette d'émojis** dans l'éditeur ; zone d'édition aux couleurs du gabarit (WYSIWYG) ; éditeur acceptant l'injection d'un modèle sans perdre le curseur ; pied de désinscription inséré avant `</body>`.
  - Correctif : libellés de niveaux de l'annuaire via gamify.levels traduits.
- **Fichiers concernés** : backend : utils/emailLayout.js (nouveau), utils/emailTemplates.js, controllers/newsletterController.js, models/PostModel.js (image+comments), controllers/communityController.js (+upload/commentaires/filtres/suggestions), routes/communityRoutes.js, middleware/uploadMiddleware.js (uploadPostImage) ; frontend : screens/community/* (refonte), components/Admin/RichEmailEditor.jsx/.scss (gabarit sombre, émojis, synchro externe), screens/admin/AdminNewsletterScreen.jsx (modèles), slices/communityApiSlice.js, locales FR/EN.
- **Tests réalisés** : builds de production OK ; vérifié en navigateur (compte démo DJ Nova) : layout 3 colonnes avec demande de Kev acceptable à droite, filtres, bouton PHOTO, **commentaire publié depuis l'interface et affiché en bulle** (+ via API) ; **aperçu visuel du nouveau gabarit e-mail** rendu (wordmark, barre néon, carte, bouton, désinscription) ; TOTP/QR non impactés.
- **Problèmes restant à résoudre** : repartage/mentions/hashtags reportés (v3) ; envoyer une campagne de test réelle depuis l'admin pour valider le rendu dans Gmail/Outlook.

## 2026-12-23 — Réseau social DJ, concours avec lecteur intégré, loader platine, section newsletter accueil, démo complète (DEC-064, DEC-065)

- **Phase concernée** : PHASE 4 — demandes du propriétaire (« tout doit être fonctionnel », données d'exemple, loader platine, section newsletter, réseau social).
- **Fonctionnalités ajoutées** :
  - **Réseau social DJ** (DEC-065, IDEA-030) : /community (icône header + lien footer, badge « à venir » retiré) — amis (demandes/acceptation/retrait, bouton sur les profils, notifications), fil avec visibilité « amis uniquement » (partage privé) ou publique, likes, sondages 2-4 options avec barres de résultats, suppression. **Freemium serveur** : gratuit = 2 publications/semaine (quota affiché), sondages et ouverture de discussion amis réservés aux comptes payants (abonnement actif ou rôle pro/équipe) ; la messagerie accepte désormais les conversations entre amis sans offre (initiateur payant requis), booking inchangé.
  - **Concours** (DEC-064, IDEA-031) : lecteur de mix INTÉGRÉ (SoundCloud/Mixcloud/YouTube, widget chargé au clic, lien externe en secours) sur les participations et les démos des profils DJ.
  - **Loader « platine CDJ »** : jog wheel en rotation (CSS pur, reduced-motion géré) remplaçant le loader waveform partout + substitué aux chargements texte de 7 écrans.
  - **Newsletter** : section dédiée sur la page d'accueil (en plus du footer) ; l'e-mail de bienvenue automatique existait déjà (DEC-042) — vérifié.
  - **Base de démonstration étendue** (`npm run demo:seed`, doc `docs/COMPTES-DEMO.md`) : + comptes kevin (gratuit, pour tester les limites) et modo (modérateur), abonnements dj_pro/dj_plus/academy sur les DJs démo avec personnalisation de page (accents cyan/rose + accroches), concours [DÉMO] en VOTE (3 participations, 5 votes), 4 amitiés (dont une demande en attente vers le compte superadmin), 4 publications dont 1 sondage voté, 2 abonnés newsletter ; purge demo:destroy étendue.
  - Correctif : niveaux de l'annuaire DJs affichés via les libellés gamify traduits (plus de clés brutes « OPENING_ACT »).
- **Fichiers concernés** : backend : FriendshipModel + PostModel (nouveaux), communityController + communityRoutes (nouveaux), messageController (conversations amis), server.js, scripts/seedDemo.js (étendu) ; frontend : screens/community/ (nouveau), components/common/MixEmbed/ (nouveau), WaveLoader (réécrit en platine), sections/NewsletterSection (nouveau), ContestScreen, DjProfileScreen (bouton ami + lecteurs démos), DjDirectoryScreen, Header, Footer, HomeScreen, slices (communityApiSlice nouveau, apiSlice tags), locales FR/EN, 7 écrans passés au loader platine ; docs/COMPTES-DEMO.md (nouveau).
- **Tests réalisés** : builds de production OK ; vérifié en navigateur connecté au compte démo DJ Nova — fil communauté (posts publics/amis, likes), sondage avec barres (3 votes), concours en phase de vote avec lecteur YouTube intégré JOUÉ sur place et vote enregistré (pouce rempli), annuaire avec badge PRO et accents personnalisés, section newsletter de l'accueil, loader platine rendu.
- **Problèmes restant à résoudre** : commentaires sous publications et partage de fichiers reportés (v2) ; les liens des participations démo sont des contenus tiers d'illustration (remplacer par de vrais mixes pour une démo client).

## 2026-12-23 — Sept chantiers majeurs : annuaire DJ, RGPD/sécurité, facturation, Academy v3, bilingue, Map v2, SEO, temps réel (DEC-056 à DEC-063)

- **Phase concernée** : PHASE 4 — validation explicite du propriétaire (« fait les 7 » + annuaire DJ ; mise en ligne IDEA-022 reportée). Aucune dépendance npm ajoutée.
- **Fonctionnalités ajoutées** :
  - **Annuaire DJ** (DEC-056) : page publique `/djs` (recherche nom/pays/style, lien header), cartes personnalisées ; accroche + couleur d'accent + bannière réservées aux plans DJ Plus/Pro (contrôle serveur, section « Personnalisation de ma page » du profil), badge PRO, classement au mérite (XP).
  - **RGPD & sécurité** (DEC-057) : onglet Sécurité du profil — 2FA TOTP maison (validée RFC 6238, QR maison étendu v5), sessions révocables (jti + migration douce), alerte e-mail nouvel appareil, export JSON de toutes les données, suppression de compte avec anonymisation (paiements conservés anonymisés).
  - **Abonnements** (DEC-058) : e-mails de relance J-7/J-1 + e-mail d'expiration, factures numérotées `FA-AAAA-xxxxx` + écran imprimable `/invoice/:ref` + liste dans le profil, codes promo (CRUD admin dans Offres, consommés à l'encaissement), essai gratuit configurable (`trial.days`/`trial.plan`), champ promo + bouton essai sur la section Offres.
  - **Academy v3** (DEC-059) : vidéos de leçons (upload privé streamé via l'API ou YouTube/Vimeo) avec reprise de lecture, certificats imprimables à QR de vérification publique, parcours guidés (section catalogue + CRUD admin).
  - **Bilingue** (DEC-060) : contenu des cours et articles traduisible (`translations.en`), servi selon la langue avec repli FR ; bouton admin « 🌍 EN » (brouillon IA à relire).
  - **DJ Map v2** (DEC-061) : import OpenStreetMap admin (prévisualisation/sélection/déduplication, attribution ODbL), « Proposer un lieu » communautaire (3/jour, modération notifiée), « Autour de moi », bouton Itinéraire.
  - **SEO** (DEC-062) : métadonnées dynamiques injectées par Express en production (OG/description par route depuis la base), sitemap.xml, robots.txt, titres d'onglet SPA.
  - **Temps réel** (DEC-063) : SSE sans dépendance — Live Requests instantanées (public, écran de salle, hôte, cabine) et badge de notifications ; polling conservé en secours (30-120 s).
- **Fichiers concernés** : backend : 8 modèles modifiés/créés (User, Payment, Course, Progress, Article, Venue, Party + PromoCode, LearningPath), 7 services créés (totp, translateService, osmImportService, seoService, realtimeService, accountSecurityController, + subscriptionService enrichi), contrôleurs user/payment/academy/blog/venue/party enrichis, routes correspondantes, server.js (SEO + SSE + /uploads/videos privé) ; frontend : écrans DjDirectory, Invoice, Certificate, VerifyCertificate créés, Profile (onglet Sécurité + personnalisation + paiements), Pricing (promo/essai), Lesson (vidéo), Academy (parcours), Map (proposer/autour de moi), VenuePanel (itinéraire), admin (Offres→promos, Cours→vidéos/parcours/EN, Articles→EN, Établissements→import OSM), hooks usePageTitle/useSse, générateur QR v5, slices et locales FR/EN.
- **Tests réalisés** : builds de production après CHAQUE chantier (7 builds, tous sans erreur) ; TOTP validé contre les vecteurs RFC 6238 ; QR v5 validé structurellement ; vérifié en navigateur : annuaire /djs (3 profils), onglet Sécurité (session migrée listée, QR 2FA affiché, session du propriétaire PRÉSERVÉE par la migration douce) ; SSE vérifié de bout en bout (flux 200 text/event-stream ; demande POSTée par l'API apparue sur la page publique en ~3 s, polling à 30 s).
- **Problèmes restant à résoudre** : notifications push Web (nécessitent la dépendance `web-push` — à valider) ; prélèvement récurrent automatique impossible avec MobuPay (cycle de relances en place) ; traductions EN des 7 cours à générer depuis l'admin (bouton 🌍 EN) puis relire ; `legal.seller` (coordonnées de facturation) à renseigner dans Paramètres ; demande de test « One More Time » laissée dans la soirée démo BQGA44.

## 2026-12-23 — Live Requests : écran de salle, QR en cabine, exclusions d'appareils, anti-spam renforcé (DEC-055)

- **Phase concernée** : PHASE 4 (Live Requests — DEC-044/045) — demandes du propriétaire.
- **Fonctionnalités ajoutées** :
  - **Écran de salle** `/p/CODE/screen` : page publique plein écran à diffuser sur les écrans du club — QR géant, code, top 8 des demandes en direct, Wake Lock, bouton plein écran. Boutons d'accès depuis l'écran hôte et le mode cabine (nouvel onglet).
  - **QR en mode cabine** à côté du code public.
  - **Exclusion d'appareils** côté hôte : bouton 🚫 sur chaque demande → choix 15 min / 1 h / définitif ; les demandes en attente du banni sont retirées ; liste « Appareils exclus » avec réintégration en un clic.
  - **Le banni le voit dès le scan** : bandeau rouge explicite sur sa page (« exclu jusqu'à HH:MM » ou définitif), formulaire masqué, votes désactivés ; refus 403 côté serveur sur demande/vote.
  - **Anti-spam renforcé** : max 3 demandes en attente par appareil + 60 s minimum entre deux demandes (en plus du rate limit IP et de la fusion des doublons en vote).
- **Fichiers concernés** : backend : models/PartyModel.js (bans), controllers/partyController.js (activeBan, cooldown, plafond par jeton, banClient/unbanClient), routes/partyRoutes.js ; frontend : screens/party/PartyDisplayScreen.jsx (nouveau), PartyScreen.jsx (bandeau banni), PartyHostScreen.jsx (ban/déban + écran de salle), BoothScreen.jsx (QR + lien), Party.scss, Booth.scss, slices/partyApiSlice.js, index.js (route /p/:code/screen), locales FR/EN (party.banned, party.display, party.host.ban*).
- **Tests réalisés** : vérifié en navigateur de bout en bout — écran de salle affiché (QR géant + top), demande créée côté public, exclusion 15 min côté hôte (demande retirée, appareil listé « Exclu jusqu'à 12:12 »), page publique du banni affichant le bandeau rouge avec l'heure de fin, réintégration rendant le formulaire ; `npm run build` sans erreur.
- **Problèmes restant à résoudre** : aucun connu. Le ban est par appareil (jeton local) : un utilisateur qui efface ses données de navigation obtient un nouveau jeton — le rate limit IP et le cooldown restent alors les garde-fous.

## 2026-12-23 — QR code Live Requests (générateur maison), contraste global des pastilles, DJ Map 3D + recentrage (DEC-053, DEC-054)

- **Phase concernée** : PHASE 4 — bugs signalés par le propriétaire + demande carte 3D.
- **Fonctionnalités ajoutées** :
  - **QR code fonctionnel** sur l'écran hôte Live Requests : générateur QR 100 % maison sans dépendance (`utils/qrcode.js`, version 4 / EC L / masque 0, ≤ 78 octets) + composant réutilisable `QrCode` (SVG, carte blanche, zone de silence). Le QR encode le lien public `…/p/CODE`.
  - **DJ Map 3D** : couche de bâtiments extrudés (hauteurs OpenStreetMap) violet sombre, visible dès le zoom 15 ; bouton « 3D » sur la carte pour basculer inclinaison (55°) et bâtiments ; `antialias` activé.
  - **Recentrage** : clic sur un marqueur ou un établissement de la liste → `flyTo` animé vers le lieu (zoom ≈ 15,8, caméra inclinée en mode 3D).
- **Corrections** :
  - La carte était **détruite et recréée à chaque changement d'URL** (`setSearchParams` instable dans les dépendances de l'effet d'initialisation) : tout recentrage était annulé et la carte revenait à la vue monde. Corrigé par une ref stable.
  - **Contraste des pastilles hors admin** : base `.dl-pill` éclaircie (texte clair, fond teinté), chips des cartes DJ Tools, badges Academy et pills affichées sur les visuels de cours (fond opaque).
- **Fichiers concernés** : frontend : utils/qrcode.js (nouveau), components/common/QrCode/ (nouveau), screens/party/PartyHostScreen.jsx, screens/map/MapScreen.jsx + .scss, components/Admin/AdminLayout.scss, screens/tools/Tools.scss, screens/academy/Academy.scss, locales FR/EN (party.host.qrLabel, map.toggle3d).
- **Tests réalisés** : vecteurs de test QR validés sous Node (bits de format BCH `0x77C4`, vecteur Reed-Solomon de référence, structure de matrice) ; vérifié en navigateur : QR affiché sur /party (soirée BQGA44), clic liste → vol vers Paris avec immeubles 3D et marqueur visible, bascule 3D → retour à plat ; `npm run build` sans erreur ; aucune erreur console.
- **Problèmes restant à résoudre** : faire scanner le QR avec un téléphone réel pour confirmation finale (mathématiques validées par vecteurs de référence, pas encore par un scan physique).

## 2026-12-23 — Correctif admin Concours : statut illisible (pastilles sans contraste)

- **Phase concernée** : PHASE 4 (admin Concours — DEC-050) — bug signalé par le propriétaire.
- **Corrections** :
  - Les 4 statuts s'affichaient comme des pastilles cliquables collées et sans contraste : impossible de distinguer l'état actif (« ouvert et clos en même temps »). Remplacées par un **badge d'état coloré net** (Brouillon gris, Ouvert vert, Vote violet, Clos rouge) + un **menu déroulant explicite** « changer le statut », avec **confirmation avant la clôture** (désignation du vainqueur).
  - Contraste des pastilles renforcé globalement : fonds teintés ajoutés aux variantes ok/off, nouvelles variantes warn (jaune) et violet.
- **Fichiers concernés** : frontend : screens/admin/AdminContestsScreen.jsx, components/Admin/AdminLayout.scss (pastilles + .dl-status-cell), locales FR/EN (changeStatus, confirmClose).
- **Tests réalisés** : vérifié en navigateur — passage Brouillon → Ouvert via le menu, badge vert « OUVERT » affiché, concours visible sur la page publique /contest avec son thème markdown rendu.
- **Problèmes restant à résoudre** : aucun connu.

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
