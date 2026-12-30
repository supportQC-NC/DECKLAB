# DECKLAB — ROADMAP

Suivi des phases et des fonctionnalités du projet DeckLab.

Document de référence : CLAUDE.md (cadrage complet). Aucune fonctionnalité listée ici ne peut être supprimée sans autorisation explicite.

## Légende

- **Statuts** : À faire · En cours · À valider · Terminé · Reporté
- **Priorités** : P1 (critique, bloque la suite) · P2 (importante) · P3 (souhaitable) · P4 (long terme)

## Dépendances entre phases

```
PHASE 0 (Initialisation — propriétaire du projet)
   └─> PHASE 1 (Homepage publique)
          └─> PHASE 2 (Authentification)
                 └─> PHASE 3 (Administration)
                        └─> PHASE 4+ (Modules métier, à définir ensemble)
```

- La PHASE 1 nécessite l'initialisation du frontend (PHASE 0).
- La PHASE 2 nécessite la validation explicite de la homepage (PHASE 1) et le backend/MongoDB initialisés (PHASE 0).
- La PHASE 3 nécessite l'authentification et les rôles (PHASE 2).
- Les modules métier (PHASE 4+) nécessitent les trois premières phases validées. Leur ordre sera défini ensemble.
- Dépendances transverses : DJ Map ← index géospatiaux MongoDB ; Avis professionnels ← DJ Map + Authentification + Modération (PHASE 3) ; DJ Booking ← Espace professionnel + DJ Map ; Monétisation ← Abonnements + Administration ; Music Library Manager / Mix Analyzer / séparation de stems ← traitements Python/FFmpeg (explicitement hors premières phases).

---

## PHASE 0 — Initialisation (réalisée personnellement par le propriétaire du projet)

| Fonctionnalité | Priorité | Statut |
|---|---|---|
| Structure initiale du projet (cf. CLAUDE.md §17) | P1 | Terminé |
| Initialisation Create React App (démarrage et compilation vérifiés le 2026-12-22) | P1 | Terminé |
| Initialisation backend Node.js/Express (démarrage, /api/health et gestion 404 vérifiés le 2026-12-22) | P1 | Terminé |
| Installation manuelle des dépendances (`npm install` racine + frontend) | P1 | Terminé |
| Connexion MongoDB (Atlas, cluster M0 — connexion vérifiée le 2026-12-22, correctif DNS SRV embarqué dans backend/config/dnsFix.js) | P1 | Terminé |
| Variables d'environnement (`.env` complet et fonctionnel) | P1 | Terminé |

**PHASE 0 terminée le 2026-12-22.** Chaîne complète vérifiée : frontend (:3000) → proxy → backend (:5000) → MongoDB Atlas.

---

## PHASE 1 — Homepage publique

Dépend de : PHASE 0 (frontend initialisé).

### Socle frontend

| Fonctionnalité | Priorité | Statut |
|---|---|---|
| Architecture frontend modulaire | P1 | Terminé |
| Charte graphique DeckLab — direction « Néon Club » (DEC-013) | P1 | Terminé |
| Composants UI réutilisables (Button, SoonBadge, SectionTitle, Waveform, LanguageSwitcher) | P1 | Terminé |
| Header (logo, ancres, langue, CTA, burger mobile) | P1 | Terminé |
| Navigation | P1 | Terminé |
| Footer | P1 | Terminé |
| Routing (React Router) | P1 | Terminé |
| Responsive desktop / tablette / mobile (mobile-first, validé par le propriétaire) | P1 | Terminé |
| Base d'internationalisation FR/EN (react-i18next, FR par défaut — DEC-014, bascule vérifiée) | P2 | Terminé |

### Sections de la homepage (ordre de présentation imposé)

| # | Section | Priorité | Statut |
|---|---|---|---|
| 1 | Hero et proposition de valeur | P1 | Terminé |
| 2 | Présentation DJ Academy | P1 | Terminé |
| 3 | Présentation DJ Tools | P1 | Terminé |
| 4 | Présentation Music Library Manager | P1 | Terminé |
| 5 | Présentation Music Discovery | P1 | Terminé |
| 6 | Présentation AI Set Builder | P1 | Terminé |
| 7 | Présentation DJ Map | P1 | Terminé |
| 8 | Présentation DJ Booking | P1 | Terminé |
| 9 | Services pour les établissements | P1 | Terminé |
| 10 | Formules d'abonnement envisagées (sans tarifs — non définis) | P1 | Terminé |
| 11 | Appels à l'inscription (CTA actifs vers /register depuis la PHASE 2) | P1 | Terminé |
| 12 | Footer | P1 | Terminé |

Contraintes : fonctionnalités futures clairement identifiées « à venir » ; aucun faux avis, faux abonnés, fausses statistiques ni établissements fictifs présentés comme réels ; pas de cartographie fonctionnelle ni d'authentification dans cette phase.

**PHASE 1 validée par le propriétaire le 2026-12-22.**

---

## PHASE 2 — Authentification

Dépend de : PHASE 1 validée explicitement + backend/MongoDB (PHASE 0).

| Fonctionnalité | Priorité | Statut |
|---|---|---|
| Inscription (DJ / Établissement — DEC-015) | P1 | Terminé |
| Connexion (refusée si e-mail non vérifié) | P1 | Terminé |
| Déconnexion | P1 | Terminé |
| Vérification de l'adresse e-mail (bloquante, lien 24 h, renvoi possible) | P1 | Terminé |
| Mot de passe oublié (lien 1 h, réponse générique) | P1 | Terminé |
| Réinitialisation du mot de passe | P1 | Terminé |
| Routes protégées (PrivateRoute + middleware protect) | P1 | Terminé |
| Profil utilisateur (nom, changement de mot de passe contrôlé) | P1 | Terminé |
| Préférences utilisateur (langue FR/EN synchronisée) | P2 | Terminé |
| Gestion sécurisée des sessions (JWT cookie httpOnly SameSite, 30 j) | P1 | Terminé |
| Rôles et permissions (dj, pro, moderateur, admin, superadmin + authorize) | P1 | Terminé |
| Multi-profils / multi-activités pour un même utilisateur | P3 | Reporté |
| Blocage de l'auto-attribution de permissions administratives à l'inscription (testé : 400) | P1 | Terminé |

**PHASE 2 validée par le propriétaire le 2026-12-22** — parcours complet testé par ses soins : inscription → e-mail reçu (SMTP Hostinger) → vérification → connexion → profil.

---

## PHASE 3 — Administration (back-office modulaire)

Dépend de : PHASE 2 (rôles et permissions).

Découpage en itérations (DEC-016). **Itération 1 (socle)** : superadmin promu (krysto.contact@gmail.com), dashboard, utilisateurs, paramètres, journaux — développée et **validée par le propriétaire le 2026-12-22**. **Itération 2 (blog)** : articles + catégories admin ET pages publiques /blog (DEC-017) — développée le 2026-12-22, parcours complet testé (brouillon invisible → publication → lecture publique). **Itération 3 (établissements)** : modèle géospatial, admin complet, espace pro « Mes établissements », revendications (DEC-018) — développée et testée le 2026-12-22. **Itération 4 (clôture, DEC-019)** : signalements & modération (rôle moderateur actif), abonnements configurables + homepage dynamique — développée et testée le 2026-12-22. Les gestions liées aux modules métier sont rattachées à leurs modules (PHASE 4), statut « Reporté ».

**PHASE 3 terminée et validée par le propriétaire le 2026-12-22.** Back-office complet : dashboard, utilisateurs, blog, établissements, revendications, signalements/modération, abonnements, paramètres, journaux.

| Fonctionnalité | Priorité | Statut |
|---|---|---|
| Dashboard (statistiques réelles : comptes, vérifiés, actifs, 7 jours, par rôle) | P1 | Terminé |
| Gestion des utilisateurs (recherche, filtres, rôles, désactivation, suppression superadmin) | P1 | Terminé |
| Gestion des établissements (modèle §5.3 complet, 14 types, index 2dsphere, géocodage Mapbox, photos) | P2 | Terminé |
| Revendications de fiches (demande pro + approbation/rejet admin) | P2 | Terminé |
| Vérifications établissements (non vérifié / en attente / vérifié, acte admin) | P2 | Terminé |
| Gestion des avis | P2 | Reporté (arrive avec le module Avis professionnels, PHASE 4) |
| Signalements (modèle générique article/établissement/utilisateur, anti-doublon, bouton sur les articles) | P2 | Terminé |
| Modération (file traiter/classer sans suite, rôle moderateur actif à périmètre restreint, journalisée) | P1 | Terminé |
| Gestion des offres de prestations | P3 | À valider (livrée avec DJ Booking — liste et suppression admin) |
| Gestion des articles (blog) — éditeur Markdown, brouillon/publié, couverture, vues | P2 | Terminé |
| Gestion des catégories (bilingues FR/EN, suppression protégée si utilisée) | P2 | Terminé |
| Gestion des formations | P3 | À valider (livrée avec DJ Academy — Administration → Formations) |
| Gestion des packs | P3 | À valider (livrée avec Music Discovery — Administration → Discovery) |
| Gestion des artistes | P3 | Reporté (arrive avec Music Discovery, PHASE 4) |
| Gestion du matériel DJ | P3 | Reporté (arrive avec DJ Equipment, PHASE 4) |
| Gestion des outils | P3 | Reporté (arrive avec DJ Tools, PHASE 4) |
| Gestion des abonnements (5 offres du cadrage configurables, homepage dynamique) | P2 | Terminé |
| Fonctionnalités par offre (noms, accroches, fonctionnalités bilingues, quotas extensibles, activation) | P2 | Terminé |
| Gestion des campagnes sponsorisées | P3 | Reporté (arrive avec la monétisation, PHASE 4) |
| Paramètres généraux (squelette clé/valeur) | P2 | Terminé |
| Journaux d'administration (toute action admin tracée dès le 1er jour) | P2 | Terminé |

---

## PHASE 4+ — Modules métier

Ordre à définir ensemble après validation des trois premières phases. Toutes les fonctionnalités ci-dessous sont **À faire**, horizon long terme, sauf mention contraire.

### Module — DJ Map (cartographie des établissements)

**Développement démarré le 2026-12-22 (PHASE 4, module 1 — DEC-020).** **Validé par le propriétaire le 2026-12-22.** Réalisé : carte Mapbox sombre `/map`, clustering, recherche par ville (géocodage public rate-limité), recherche dans la zone affichée (bounding box géospatiale), filtres (type, style, recrute, vérifiés), liste synchronisée, fiche en panneau latéral avec URL partageable, badge « Vérifié », signalement des fiches. Restent : géolocalisation avec consentement, favoris, mise en évidence des sponsorisés (monétisation), établissements à proximité, ajout par la communauté.

| Fonctionnalité | Priorité |
|---|---|
| Architecture géospatiale MongoDB (index 2dsphere) | P1 |
| Carte Mapbox GL JS avec identité visuelle DeckLab | P1 |
| Recherche par pays, ville ou adresse | P1 |
| Géolocalisation avec consentement | P2 |
| Recherche dans la zone affichée | P1 |
| Clustering des marqueurs | P1 |
| Filtres avancés (localisation, distance, style, type, matériel, recherche active, expérience, rémunération, accueil, retours, vérifiés) | P1 |
| Établissements à proximité | P2 |
| Liste synchronisée avec la carte | P1 |
| Fiche établissement complète (cf. CLAUDE.md §5.3) | P1 |
| Favoris | P2 |
| Mise en évidence des établissements recherchant des DJs | P2 |
| Affichage des établissements sponsorisés clairement identifiés | P2 |
| Ajout d'établissements par admins, pros et communauté | P2 |
| Sources de données autorisées uniquement (pas de scraping non vérifié) | P1 |
| 14 types d'établissements (discothèques, clubs, bars, beach clubs, restaurants, rooftops, hôtels, resorts, festivals, salles de concert, organisateurs, agences de booking, casinos, lieux privés) | P1 |

### Module — Avis professionnels et suivi de paiement

**v1 développée et testée le 2026-12-23 (PHASE 4, module 7 — DEC-034), à valider.** Avis des DJs sur les fiches (note globale + 11 critères optionnels, un avis par DJ/établissement, modifiable avec historique), suivi de paiement (6 statuts, délai convenu, date effective, aucun montant public), badge « Prestation vérifiée » via candidature acceptée Booking, justificatif confidentiel privé, droit de réponse du pro, agrégats de fiche (moyenne, nombre, % paiements conformes), signalement + écran admin Avis (retrait motivé/rétablissement, journalisé), interrupteur global `reviews.enabled`, notifications. **Restent** : étude de conformité juridique avant ouverture publique, détection automatique des avis suspects, processus de contestation formalisé.

Dépend de : DJ Map + Authentification + Modération. Conformité juridique à étudier avant ouverture au public.

| Fonctionnalité | Priorité |
|---|---|
| Avis des DJs ayant réellement effectué une prestation | P1 |
| Critères d'évaluation (accueil, engagements, matériel, sonorisation, organisation, sécurité, communication, conditions, contrat, cachet, délais de paiement, expérience générale) | P1 |
| Suivi de l'expérience de paiement (statuts : convenu, retard, partiel, dû, litige, non renseigné) | P1 |
| Dates et délais de paiement (prestation, délai convenu, paiement effectif) | P2 |
| Mise à jour des témoignages | P2 |
| Justificatifs confidentiels à la modération (jamais publics) | P1 |
| Distinction avis vérifiés / non vérifiés | P1 |
| Signalement des avis | P1 |
| Modération administrative | P1 |
| Droit de réponse des établissements | P1 |
| Processus de contestation | P1 |
| Historique des modifications | P2 |
| Détection des avis suspects | P2 |
| Protection contre les faux comptes | P1 |
| Prévention du harcèlement | P1 |
| Vérification facultative de la prestation | P2 |
| Distinction faits rapportés / opinions | P1 |
| Transparence sur le nombre et l'ancienneté des avis | P2 |
| Impossibilité de payer pour supprimer un avis légitime ou modifier une note | P1 |

### Module — Espace professionnel établissements

**Statistiques livrées le 2026-12-23 (DEC-040), à valider** : vues de fiche par jour (30 jours), offres ouvertes, candidatures, avis et fiabilité de paiement — panneau « Stats » dans Mes établissements.

Dépend de : Authentification + DJ Map.

| Fonctionnalité | Priorité |
|---|---|
| Compte professionnel et revendication de fiche | P1 |
| Processus de vérification avant contrôle de la fiche | P1 |
| Dashboard : gestion de la fiche, coordonnées, photos, matériel | P1 |
| Publication d'offres DJ | P2 |
| Réception des candidatures | P2 |
| Gestion des échanges | P2 |
| Statistiques | P2 |
| Réponse aux avis | P1 |
| Historique des collaborations | P3 |
| Gestion de l'abonnement | P2 |
| Gestion des campagnes de visibilité | P3 |
| Multi-établissements pour un utilisateur professionnel | P3 |

### Module — DJ Booking (mise en relation)

**v1 développée et testée le 2026-12-22 (PHASE 4, module 5 — DEC-026), à valider.** Profils DJ enrichis (nom d'artiste, photo, bio, pays/ville/zone, styles, expérience, matériel, disponibilités, tarif indicatif, réseaux, démos/vidéos, références, mobilité internationale, visibilité publique opt-in + page /dj/:id protégée quand privée) ; offres de prestations publiées par les pros depuis leurs établissements (date, horaire, durée, styles, niveau, budget, matériel/transport/hébergement) ; page publique /booking (recherche, filtres) ; candidatures (message + cachet proposé, une active par offre, auto-candidature bloquée), gestion pro (consultation des profils, accepter/refuser), suivi DJ (onglet Mes candidatures, retrait), admin (liste/suppression). **Reportés tracés** : calendrier visuel, modèles de contrat, paiement des prestations, avis établissements→DJs. **Livré depuis : messagerie professionnelle (2026-12-22)** — conversations restreintes au lien de booking (créateur d'offre ↔ candidat), fil /messages, bouton Contacter côté pro.

Dépend de : Espace professionnel + profils DJ.

| Fonctionnalité | Priorité |
|---|---|
| Profils professionnels DJ (nom d'artiste, photo, bio, zone, styles, expérience, matériel, disponibilités, tarif, réseaux, mixes démo, vidéos, références, portfolio, avis, mobilité internationale) | P1 |
| Offres de prestations (date, lieu, style, durée, niveau, budget, matériel, transport, hébergement, infos) | P1 |
| Recherche d'offres | P1 |
| Candidatures | P1 |
| Consultation des profils | P1 |
| Messagerie professionnelle | P2 |
| Gestion des propositions | P2 |
| Calendrier des prestations | P2 |
| Statut des candidatures | P2 |
| Historique des collaborations | P3 |
| Notifications | P2 |
| Modèles de contrat ou devis | P4 |
| Paiement sécurisé des prestations (étude ultérieure, indépendant des abonnements) | P4 |

### Module — Monétisation

**v2 développée le 2026-12-23 (DEC-037), à valider.** Offre « Academy » mensuelle créée (prix à fixer dans l'admin) ; palier gratuit Academy (2 premières leçons par cours, verrouillage serveur, droits acquis conservés) ; **crédits IA** par offre (inclus mensuels configurables + packs de recharge permanents payés via MobuPay, débit avant traitement, remboursement auto sur échec, journal complet, panneau profil + bandeaux outils). Restent : fixation des prix par le propriétaire, test de bout en bout de l'achat de pack en sandbox, quotas d'offres non-IA (nb d'offres de prestations…), campagnes sponsorisées.

Dépend de : Administration (offres configurables) + Espace professionnel.

| Fonctionnalité | Priorité |
|---|---|
| Abonnement DJ Free — 0 € (tarifs de lancement DEC-025 affichés sur la homepage) | P1 |
| Abonnement DJ Plus (formations complètes, routines personnalisées, Library Manager, outils avancés, coach IA) | P2 |
| Abonnement DJ Pro (AI Set Builder avancé, Mashup Finder, analyse de mixes, fonctionnalités pro, quotas IA supérieurs) | P2 |
| Établissement gratuit (carte, fiche publique, infos essentielles, réponse aux avis, offres limitées) | P1 |
| Établissement Premium (fiche enrichie, galerie, statistiques avancées, offres supplémentaires, candidatures, mise en avant identifiable, recrutement avancé) | P2 |
| Campagnes sponsorisées (carte, résultats, actualités, promotion d'offre, ciblage géographique, période, styles) | P3 |
| Statistiques de campagnes (impressions, consultations, clics, contacts, candidatures) | P3 |
| Identification claire de toute mise en avant payante | P1 |
| Le paiement ne modifie jamais note de confiance, avis ou statut de vérification | P1 |
| Offres, fonctionnalités et quotas configurables depuis l'administration | P1 |
| Autres revenus (affiliation matériel, affiliation samples, vente de formations, packs originaux, marketplace, services de booking, partenariats événementiels) | P4 |

### Module — DJ Academy

**v1 développée le 2026-12-22 (PHASE 4, module 4 — DEC-024), à valider.** Formations structurées en leçons Markdown (niveau, durée, couverture, brouillon/publié), catalogue public `/academy` filtrable par niveau, lecteur de leçon avec navigation, **suivi de progression** par utilisateur (leçons cochées, pourcentage), gestion admin « Formations » complète (reportée de PHASE 3, livrée ici). **Premier cours publié : « Enchaînements & phrasé musical : mixer au bon moment »** — 8 leçons, 140 min (phrases 8/16/32, anatomie intro/build/drop/break/outro, phrase matching, transitions dans les breaks, cuts/swaps/double drops, build-ups croisés, loops/FX/sorties de secours, erreurs classiques + plan d'entraînement 4 semaines). **École en ligne (DEC-025, même jour)** : QCM par leçon (24 questions rédigées sur le cours Enchaînements), correction serveur (bonnes réponses jamais exposées avant soumission), **seuil 70 % = leçon validée = leçon suivante débloquée**, saut bloqué côté serveur (403), visiteurs limités à la leçon 1 (contenu verrouillé non servi), explications pédagogiques après correction, retentative illimitée, éditeur de QCM dans l'admin. Restent : vidéos, challenges, programmes personnalisés, coach IA. **Ajouts du 2026-12-22 (DEC-029/DEC-030)** : schémas visuels de structure de morceaux dans les leçons (blocs structure, composant TrackStructure) ; catalogue refondu en liste lisible (rangées pleine largeur, progression, CTA contextuel) ; **deuxième cours publié : « Prendre en main la DDJ-GRV6 » (8 chapitres + QCM, 130 min, schéma pédagogique SVG original à 18 pastilles numérotées)** ; fuite des réponses de QCM corrigée sur le catalogue public. **Pack de 7 cours DJ publiés le 2026-12-23 (DEC-036)** : Bases du DJing, Beatmatching, Mixer propre, Mix harmonique, Mashup (cadre légal inclus), Mixer tous les styles (afro/open format), Mixer en soirée — 43 leçons, 129 QCM, ≈ 661 min, contenu 100 % original, seed `academy:seed:pack`. Le catalogue compte 9 formations publiées. **Refonte visuelle Academy livrée le 2026-12-23 (DEC-035), à valider** : catalogue immersif (stats réelles, parcours 4 étapes, filtres cartes-radio, cartes avec aperçu du programme et badges), fiche cours en hero + timeline verticale + « Ce que tu sauras faire » (champ `outcomes` éditable admin) + « Comment ça marche », lecteur de leçon avec barre de progression et sommaire latéral sticky. Restent : covers d'illustration des 7 nouveaux cours, remplissage des `outcomes`, avis de formations (IDEA-008, à étudier).

| Fonctionnalité | Priorité |
|---|---|
| Formations tous niveaux | P2 |
| Tutoriels écrits et vidéo | P2 |
| Apprentissage du scratch | P3 |
| Techniques d'enchaînement | P2 |
| Mix harmonique | P2 |
| Utilisation des effets | P3 |
| Stems | P3 |
| Finger Drumming | P3 |
| Live Remix | P3 |
| Routines de performance | P3 |
| Programmes d'entraînement personnalisés | P3 |
| Suivi de progression | P3 |
| Challenges et exercices (QCM de validation livrés — DEC-025 ; challenges communautaires restants) | P3 |

### Module — DJ Tools

**v1 développée le 2026-12-22 (PHASE 4, module 2 — DEC-021), à valider.** Hub `/tools` + 5 outils navigateur : Tap BPM (moyenne glissante, barre espace), roue Camelot interactive (SVG, règles ±1/relative/energy/quinte, FR/EN), calculateur de pitch (%↔BPM, demi-tons), mesures & Beat FX (durées, divisions pointées/triolets), métronome Web Audio (lookahead, 4/4-3/4, temps fort accentué). **v2 le même jour (DEC-022)** : +5 outils navigateur — convertisseur (décodage natif → WAV PCM 16 bits), découpe de samples (waveform canvas, pré-écoute, export du passage), normalisation de pic (cible -0,1/-1/-3 dBFS), générateur de playlists harmoniques (parsing titre;BPM;clé, ordonnancement glouton règles Camelot + proximité BPM, export CSV), générateur de routines (banque de 20 exercices réels bilingues, niveau/durée/focus). Traitement 100 % local (confidentialité). Gabarit outils élargi (1320 px — exigence largeur). **Séparation de stems livrée le 2026-12-23 (DEC-031), à valider** : Demucs htdemucs local (venv Python du projet), 2 ou 4 stems, MP3 192 kbps, file d'attente serveur avec progression, quota 3/jour, rétention 24 h, fichiers privés servis via l'API — le module DJ Tools n'a plus d'outil « à venir ». **Hub redessiné le 2026-12-23 (DEC-032)** : 4 catégories, cartes enrichies (pastille d'icône, badges 100 % local / IA serveur / connexion, hover néon). **+7 outils le 2026-12-23 (DEC-033, IDEA-001→007), à valider** : détection de BPM, détection de clé Camelot, notations de clés, tracklist horodatée, minuteur de set, analyse LUFS, calculateur de cachet — tous 100 % navigateur (bibliothèque locale `utils/analysis.js`).

| Fonctionnalité | Priorité |
|---|---|
| Tap BPM | P2 |
| Calculateur BPM | P2 |
| Calculateur de pitch | P2 |
| Roue Camelot interactive | P2 |
| Calculateur de durée des mesures | P3 |
| Calculateur de Beat FX | P3 |
| Métronome | P3 |
| Générateur de routines | P3 |
| Convertisseur audio (nécessite traitements audio) | P4 |
| Découpage de samples (nécessite traitements audio) | P4 |
| Normalisation audio (nécessite traitements audio) | P4 |
| Séparation de Stems — livrée (Demucs local, DEC-031), à valider | P4 |
| Génération de playlists | P3 |
| Détection de BPM (IDEA-001) — livrée 2026-12-23, à valider | P3 |
| Détection de clé Camelot (IDEA-002) — livrée 2026-12-23, à valider | P3 |
| Notations de clés Camelot/Open Key/classique (IDEA-003) — livrée 2026-12-23, à valider | P3 |
| Tracklist horodatée (IDEA-004) — livrée 2026-12-23, à valider | P3 |
| Minuteur de set (IDEA-005) — livrée 2026-12-23, à valider | P3 |
| Analyse de loudness LUFS (IDEA-006) — livrée 2026-12-23, à valider | P3 |
| Calculateur de cachet (IDEA-007) — livrée 2026-12-23, à valider | P3 |

### Module — Music Library Manager (application desktop)

Dépend de : traitements Python/FFmpeg (hors premières phases). Exécution locale privilégiée.

| Fonctionnalité | Priorité |
|---|---|
| Application desktop téléchargeable (Windows, puis macOS) | P4 |
| Analyse des bibliothèques locales | P4 |
| Détection de doublons | P4 |
| Analyse BPM | P4 |
| Analyse harmonique | P4 |
| Analyse énergétique | P4 |
| Gestion des métadonnées | P4 |
| Détection fichiers corrompus ou suspects | P4 |
| Organisation automatique des dossiers | P4 |
| Renommage des fichiers | P4 |
| Sauvegarde | P4 |
| Création de playlists | P4 |
| Export vers formats logiciels DJ | P4 |
| Surveillance des dossiers de téléchargement | P4 |

### Module — AI Set Builder

**v1 développée et testée le 2026-12-22 (PHASE 4, module 3 — DEC-023), à valider.** `/set-builder` (connectés) : morceaux fournis (titre;BPM;clé;énergie) + durée + ambiance → Claude (claude-opus-5, SDK officiel, clé serveur uniquement) ordonne le set avec progression d'énergie, « pourquoi ici » et conseil de transition par morceau, export CSV. Garde-fou anti-invention (titres filtrés sur la liste fournie), refus IA gérés, quota v1 : 10 générations/jour/utilisateur. Homepage : badges « à venir » retirés des modules réellement disponibles (Tools, Map, Set Builder) remplacés par un bouton Explorer. Restent (itérations suivantes) : suggestions d'effets, routines personnalisées IA, quotas par offre.

| Fonctionnalité | Priorité |
|---|---|
| Création intelligente de sets | P4 |
| Sélection de morceaux compatibles | P4 |
| Progression énergétique | P4 |
| Suggestions d'enchaînements | P4 |
| Préparation des transitions | P4 |
| Suggestions d'effets | P4 |
| Création de routines personnalisées | P4 |

### Module — Mashup Finder

| Fonctionnalité | Priorité |
|---|---|
| Recherche d'acapellas compatibles | P4 |
| Recherche d'instrumentaux | P4 |
| Compatibilité harmonique et rythmique | P4 |
| Suggestions de mashups | P4 |
| Construction de montées vocales | P4 |
| Suggestions de drops | P4 |

### Module — Music Discovery

**v1 développée le 2026-12-22 (PHASE 4, module 6 — DEC-028), à valider.** Annuaire public `/discovery` : 9 familles du cadrage (packs de remixes, mashups, bootlegs, acapellas, scratch tools, sample packs, risers, record pools, promotions), filtres + recherche, cartes avec lien externe et rappel « lien officiel » ; gestion admin complète (CRUD journalisé) avec consigne liens officiels uniquement (§4.6). Restent : suivi des artistes favoris et notifications de sorties.

| Fonctionnalité | Priorité |
|---|---|
| Annuaire des téléchargements gratuits (liens officiels privilégiés) | P2 |
| Packs de remixes | P3 |
| Mashups | P3 |
| Bootlegs | P3 |
| Acapellas | P3 |
| Scratch Tools | P3 |
| Sample Packs | P3 |
| Risers et impacts | P3 |
| Record Pools | P3 |
| Promotions | P3 |
| Suivi des artistes et producteurs favoris | P3 |
| Notifications lors de nouvelles publications | P3 |

### Module — DJ Equipment

| Fonctionnalité | Priorité |
|---|---|
| Base de données (contrôleurs, platines, tables de mixage, enceintes, logiciels, ordinateurs, accessoires) | P3 |
| Guides, tutoriels, documentation officielle par équipement | P3 |
| Comparatifs | P3 |
| Conseils et procédures de dépannage | P3 |

### Module — Mix Analyzer

**v1 développée le 2026-12-23 (DEC-039), à valider.** `/mix-analyzer` (connectés) : analyse 100 % locale des mixes enregistrés (BPM par segment + principal + stabilité, courbe d'énergie, loudness approché, pic, écrêtage) et rapport d'amélioration personnalisé par IA (métriques seules transmises, 2 crédits). Restent : analyse fréquentielle détaillée, historique des analyses.

Dépend de : traitements audio (hors premières phases).

| Fonctionnalité | Priorité |
|---|---|
| Importation de mixes enregistrés | P4 |
| Analyse des variations de BPM | P4 |
| Analyse énergétique | P4 |
| Analyse fréquentielle | P4 |
| Détection de saturation | P4 |
| Analyse des niveaux sonores | P4 |
| Rapport d'amélioration personnalisé | P4 |

### Module — DJ Community

| Fonctionnalité | Priorité |
|---|---|
| Profils publics | P2 |
| Réseau professionnel | P3 |
| Suivi d'autres DJs | P3 |
| Partage de routines | P3 |
| Challenges | P3 |
| Commentaires | P3 |
| Favoris | P3 |
| Notifications | P3 |
| Messagerie | P3 |
| Marketplace (à terme) | P4 |

### Module — Blog

| Fonctionnalité | Priorité |
|---|---|
| Actualités | P2 |
| Guides | P2 |
| Tests matériels | P3 |
| Tutoriels | P2 |
| Techniques de mix | P3 |
| Découverte musicale | P3 |
| Sélection de packs gratuits | P3 |
| Actualités des logiciels DJ | P3 |
| Conseils professionnels | P3 |

### Transverse — Monétisation : paiement en ligne

**MobuPay sandbox intégré le 2026-12-22 (DEC-027), à valider.** Abonnements payés via lien de paiement hébergé (POST /payments/links), conversion EUR→XPF (parité CFP 119,332), webhook signé HMAC-SHA256 V2 (corps brut, tolérance 5 min, comparaison temps constant) → abonnement 30 jours sur l'utilisateur, modèle Payment tracé, page /payment/result (polling), boutons « S'abonner (test) » sur les offres payantes, admin /api/admin/payments. **Vérifié de bout en bout le 2026-12-22 en sandbox réelle : échec (challenge → FAILED → « Paiement refusé ») ET succès (frictionless → CAPTURED → abonnement DJ Pro actif jusqu'au 21/01/2027 + notification).** En local le webhook est remplacé par la relecture GET /payments/{id} (champ réel `linkUrl`, notificationUrl privée omise). Clés marchandes sk_test_/whsec_ fournies par le propriétaire (variables MOBUPAY_KEY acceptées) — **à régénérer avant la prod (transit par conversation)**. Rappel J-3 + expiration automatique par scheduler 6 h livrés (2026-12-22). Restent : webhook signé en conditions publiques, récurrence par prélèvement MobuPay, factures, quotas par offre, sk_live_.

### Transverse — Administration v2 (livrée le 2026-12-23, à valider — DEC-052)

| Fonctionnalité | Statut |
|---|---|
| Éditeur de newsletter visuel (barre d'outils, boutons d'action, aperçu gabarit e-mail, zéro code) | À valider |
| Envoi de test à soi-même avant campagne + historique des campagnes (progression, statut, auteur) | À valider |
| Dashboard global : 10 indicateurs réels de toute la plateforme, cartes cliquables | À valider |
| Navigation admin groupée par sections (Pilotage/Contenu/Communauté/Business/Système) | À valider |

### Transverse — Pack « croissance » (livré le 2026-12-23, à valider — DEC-044 → DEC-051)

| Fonctionnalité | Statut |
|---|---|
| Live Requests : demandes du public par code/lien, sans compte, pilotage DJ (DEC-044) | À valider |
| Mode cabine : minuteur + file de demandes + notes, plein écran (DEC-045) | À valider |
| Matching offres ↔ DJs : alertes automatiques + DJs suggérés côté pro (DEC-046) | À valider |
| Coach IA personnel nourri de la progression réelle (DEC-047) | À valider |
| Gamification : XP, 6 niveaux, badges, séries, défi de la semaine (DEC-048) | À valider |
| EPK : press kit public imprimable + bio améliorée par IA (DEC-049) | À valider |
| Concours de mix mensuel : participations par lien, vote, palmarès, admin (DEC-050) | À valider |
| Analyseur de bibliothèque local : dossier entier → BPM/clé/doublons/CSV (DEC-051) | À valider |

### Transverse — PWA, newsletter, e-mails et légal (livrés le 2026-12-23, à valider)

| Fonctionnalité | Statut |
|---|---|
| PWA : manifest, icônes originales, service worker (hors-ligne du shell, jamais /api ni fichiers privés), production uniquement (DEC-041) | À valider |
| Newsletter publique (footer, sans compte) + bienvenue + désinscription par jeton (DEC-042) | À valider |
| Admin Newsletter : abonnés, recherche, désinscription, campagnes HTML en arrière-plan (DEC-042) | À valider |
| Relances de progression Academy par e-mail (opt-out profil, max 1/3 semaines) (DEC-042) | À valider |
| Mentions légales, CGU, CGV : modèles seedés, éditables dans Paramètres, pages /legal/:doc + footer (DEC-043) — à compléter et faire valider juridiquement | À valider |
| Bandeau cookies informatif à la première visite (cookies essentiels uniquement) (DEC-043) | À valider |

### Transverse — Sept grands chantiers (livrés le 2026-12-23, à valider — DEC-056 → DEC-063)

Validés explicitement par le propriétaire (« fait les 7 » + annuaire DJ). La mise en
production (IDEA-022) est REPORTÉE à sa demande : « on crée d'abord une app solide ».

| Fonctionnalité | Statut |
|---|---|
| Annuaire DJ /djs + personnalisation de page par plans payants (accroche, couleur, bannière, badge PRO) (DEC-056, IDEA-029) | À valider |
| RGPD & sécurité : 2FA TOTP, sessions révocables, alertes de connexion, export RGPD, suppression de compte (DEC-057, IDEA-028) | À valider |
| Abonnements : relances J-7/J-1, factures numérotées imprimables, codes promo admin, essai gratuit configurable (DEC-058, IDEA-023) | À valider |
| Academy v3 : vidéos de leçons protégées avec reprise, certificats vérifiables par QR, parcours guidés (DEC-059, IDEA-025) | À valider |
| Contenu bilingue : cours et articles traduisibles, brouillons IA à relire, repli FR (DEC-060, IDEA-026) | À valider |
| DJ Map v2 : import OpenStreetMap admin (attribution ODbL), propositions communautaires, autour de moi, itinéraire (DEC-061, IDEA-027) | À valider |
| SEO : métadonnées dynamiques serveur (prod), sitemap.xml, robots.txt, titres d'onglet (DEC-062, IDEA-024) | À valider |
| Temps réel SSE : Live Requests et notifications instantanées, polling en secours (DEC-063, IDEA-021) — push Web : infrastructure livrée en DEC-082 (dépendance web-push installée par le propriétaire) | À valider |

### Transverse — Communauté, concours fonctionnel et démo (livrés le 2026-12-23, à valider — DEC-064/065)

| Fonctionnalité | Statut |
|---|---|
| Réseau social DJ /community : amis, fil privé/public, sondages, likes — freemium serveur (2 publications/semaine gratuit, sondages et discussion payants) (DEC-065, IDEA-030) | À valider |
| Messagerie étendue aux amis (initiateur payant) — booking inchangé (DEC-065) | À valider |
| Lecteur de mix intégré SoundCloud/Mixcloud/YouTube (concours + profils) (DEC-064, IDEA-031) | À valider |
| Loader « platine CDJ » global (DEC-064) | À valider |
| Section newsletter dédiée sur l'accueil (bienvenue automatique déjà en place) (DEC-064) | À valider |
| Base de démo étendue : 7 comptes tous rôles/paliers, concours en vote, communauté peuplée (docs/COMPTES-DEMO.md) (DEC-064) | À valider |
| Communauté v2 : pleine largeur 3 colonnes, commentaires, photos, lecteur dans le fil, filtres, suggestions (DEC-066) | À valider |
| E-mails pro charte Néon Club (tous les automatiques + campagnes), 4 modèles de campagne, émojis dans l'éditeur (DEC-067) | À valider |
| DJ Map en Mapbox Standard 3D, éclairage « dusk », slots + marqueurs émissifs (DEC-068) | À valider |
| Refonte du profil DJ public : hero personnalisé, stats, lecteurs intégrés, colonne booking (DEC-069) | À valider |
| Recherche globale Ctrl+K : palette header + endpoint /api/search (IDEA-040, DEC-070) | À valider |
| Onboarding gamifié : checklist 6 étapes, badge + 50 XP (IDEA-041, DEC-070) | À valider |
| Agenda DJ /calendar : mois, indisponibilités, export iCal (IDEA-042, DEC-070) | À valider |
| Crews : collectifs, onglet communauté, candidature de groupe (IDEA-043, DEC-070) | À valider |
| DeckLab Wrapped /wrapped : rétrospective annuelle partageable (IDEA-044, DEC-070) | À valider |
| Marketplace occasion /market : annonces matériel + contact messagerie (IDEA-045, DEC-070) | À valider |
| Pack polish : 2FA codes secours, code-splitting, favoris outils, reprise + notes Academy, discuter direct, jauge profil, CSV + graphes admin, alertes recherches booking (IDEA-046, DEC-070) | À valider |
| Refonte accueil « vendeuse » : hero émotionnel, promesses, vitrine modules, section essai (DEC-071) | À valider |
| Essai gratuit 10 jours unique par e-mail : registre haché, activation à la vérification (DEC-071) | À valider |
| Débit différé par carte à J+10 (nécessite Stripe — dépendance à valider) (DEC-071 pt 4) | Reporté |
| Page /pricing : bascule annuel (mois offerts), DJ/établissements séparés, devise par localisation XPF/€/$ (DEC-072) | À valider |
| Teaser offres sur l'accueil : « à partir de … », En savoir plus, Découvrir les offres (DEC-072) | À valider |
| Admin : création/suppression d'offres personnalisées + mois offerts par offre (DEC-072) | À valider |
| Tableau comparatif des offres sur /pricing (IDEA-047, DEC-073) | À valider |
| Parrainage : code + lien, mois offerts au parrain, remise filleul (IDEA-048, DEC-073) | À valider |
| Upgrade d'offre au prorata, downgrade à l'échéance (IDEA-049, DEC-073) | À valider |
| Relance e-mail des paiements d'abonnement abandonnés (IDEA-050, DEC-073) | À valider |
| Erreurs backend bilingues : en-tête x-lang + dictionnaire (~70 messages) (IDEA-052, DEC-073) | À valider |
| Pages villes SEO /scene + meta + sitemap (IDEA-053, DEC-073) | À valider |
| Reçu par e-mail à l'encaissement + facture enrichie (IDEA-054, DEC-073) | À valider |
| Facture PDF maison jointe au reçu + téléchargement PDF (DEC-074) | À valider |
| SOS DJ : alertes ville, badge, filtre, compteur soirées sauvées (IDEA-032, DEC-074) | À valider |
| Fiches de soirée co-signées + dates vérifiées sur le profil (IDEA-033, DEC-074) | À valider |
| Rider intelligent : compatibilité matériel estimée sur les offres (IDEA-034, DEC-074) | À valider |
| Widgets embarquables /embed DJ + établissement (IDEA-035, DEC-074) | À valider |
| DJs du mois par ville (activité réelle 30 j) (IDEA-036, DEC-074) | À valider |
| Open decks : offres non rémunérées signalées + filtre (IDEA-037, DEC-074) | À valider |
| DeckLab Radio /radio (IDEA-038, DEC-074) | À valider |
| Guide des établissements /guide-etablissements (IDEA-039, DEC-074) | À valider |
| Pages « En savoir plus » des 7 modules (/features/:key) + SEO (DEC-075) | À valider |
| Music Library Manager version web locale (/library, DJ Plus/Pro) (DEC-075) | À valider |
| Music Library Manager application desktop téléchargeable (§4.3) | À faire |
| DJ Academy pack 2 : 5 formations / 40 leçons / 120 QCM (DEC-076) | À valider |
| Recentrage DJ Tools vs Rekordbox/Serato : retrait Normalisation, fusion BPM/clé/playlists dans l'Analyseur, repositionnement Stems/Sampler (DEC-077) | À valider |
| Pont Analyseur de bibliothèque → AI Set Builder (pré-remplissage des titres analysés) (DEC-077) | À valider |
| Export Rekordbox XML depuis le Music Library Manager (DEC-077) | À valider |
| Export Serato crates (app desktop §4.3, format propriétaire) (DEC-077) | Reporté |
| Module Ressources /resources : liens par thèmes + badges, propositions validées par admin, réservé abonnés (DEC-078) | À valider |
| Admin Ressources : modération, CRUD, thèmes & badges (DEC-078) | À valider |
| Blog mode média : une, chapo, temps de lecture, partage social, à lire aussi, encart inscription, og:type article (DEC-079) | À valider |
| Promo Studio phase A : annuaire cibles admin, pitchs IA, mini-CRM outreach, SMTP personnel chiffré, saisie followers + courbes (IDEA-056, DEC-081 — DJ Pro + admin) | À valider |
| Promo Studio phase B complète : plan de com IA, prédictions, rappels hebdo, objectifs chiffrés + itération 3 (relances, stats, import CSV, plaquette PDF, langue auto, pont calendrier, anti-doublon, modèles) (IDEA-056, DEC-081) | À valider |
| Promo Studio phase C : APIs réseaux officielles (YouTube puis Meta/TikTok), envoi assisté (IDEA-056, DEC-081) | Reporté |
| « Mon espace » /dashboard : hub personnel (dates, candidatures, crédits, Academy, Promo, push) + atterrissage post-connexion (DEC-082) | À valider |
| Admin Santé système /admin/health (ping Mongo, secrets, balayages) + script de sauvegarde npm run db:backup (DEC-082) | À valider |
| Recherche globale admin dans la sidebar (users, articles, fiches, ressources) (DEC-082) | À valider |
| Bannière 2FA pour les comptes d'administration (DEC-082) | À valider |
| Lot qualité : pagination paiements admin, focus trap palette Ctrl+K, exports CSV streamés (DEC-082) | À valider |
| Notifications push web : infrastructure complète (VAPID, abonnements, service worker) — active dès installation de web-push + clés (DEC-082) | À valider |
| Campagnes sponsorisées (§8) : checkout MobuPay 7/14/30 j, badge + tête de liste carte, stats impressions/clics, admin /admin/sponsor, tarif configurable (DEC-083) | À valider |
| Placements sponsorisés actualités (encarts blog) + promotion d'offres booking (§8, DEC-084) | À valider |
| DJ Equipment (§4.7) : catalogue /equipment + fiches SEO, CRUD admin, seed 14 références réelles (DEC-084) | À valider |
| Mashup Finder (§4.5) : paires IA compatibles + plans de construction, DJ Pro, 2 crédits (DEC-084) | À valider |
| Equipment visible : SEO serveur (meta + sitemap), 8e carte homepage, page /features/equipment (DEC-085) | À valider |
| Admin Offres de prestations : écran /admin/gigs, fermeture + suppression (PHASE 3, DEC-085) | À valider |
| Avis communautaires matériel : notes ★, badge propriétaire, modération motivée (DEC-086) | À valider |
| Affiliation matériel (§9) | Reporté |
| Mix Analyzer : analyse fréquentielle 3 bandes + verdict de balance (§4.8 complété, DEC-086) | À valider |
| Sonde chaîne audio (venv Python/Demucs, FFmpeg) sur /admin/health (DEC-086) | À valider |
| Devis PDF du DJ depuis le calculateur de cachet (§6, DEC-087) | À valider |
| Tableau de bord pro /pro : candidatures, avis sans réponse, audience, campagnes (§7, DEC-087) | À valider |
| Défi d'entraînement hebdo (26 exercices cyclés, +10 XP) + programme IA 4 semaines (§4.1, DEC-087) | À valider |
| Revenus admin : 12 mois par source, MRR, conversion essai, expirations J-7 (DEC-087) | À valider |
| Co-gestion des fiches (§7) : invitations de comptes pro, 5 max, retrait (DEC-083) | À valider |
| Préférences push par catégorie dans le centre de notifications (DEC-083) | À valider |
| Sauvegarde MongoDB quotidienne automatique (BACKUP_ENABLED) + statut sur /admin/health (DEC-083) | À valider |
| Checklist de mise en production docs/PRODUCTION.md (DEC-083) | À valider |

### Transverse — Internationalisation

| Fonctionnalité | Priorité |
|---|---|
| Français et anglais dès le départ | P1 |
| Ajout ultérieur d'autres langues | P4 |
| Formats de dates localisés | P2 |
| Fuseaux horaires | P2 |
| Devises multiples | P3 |
| Gestion des pays et régions | P2 |
| Recherche géographique internationale | P2 |

### Transverse — Sécurité et qualité (toutes phases)

| Exigence | Priorité |
|---|---|
| Architecture maintenable, séparation frontend/backend | P1 |
| Validation côté serveur | P1 |
| Contrôles d'accès côté backend | P1 |
| Gestion des permissions | P1 |
| Sécurisation des mots de passe | P1 |
| Gestion sécurisée des sessions | P1 |
| Limitation des requêtes abusives (rate limiting) | P1 |
| Gestion centralisée des erreurs | P1 |
| Protection des données personnelles | P1 |
| Variables d'environnement, aucun secret dans le code | P1 |
| Journalisation pertinente | P2 |
| Sauvegardes | P2 |
| Protection contre les suppressions accidentelles | P1 |
