# DECKLAB — Checklist de mise en production (DEC-083)

État au 2026-12-30. Chaque case est à cocher AVANT l'ouverture publique.
Les éléments marqués ✅ sont déjà couverts par le code ; les 🔲 demandent
une action du propriétaire (hébergeur, DNS, contenus).

## 1. Variables d'environnement (serveur de production)

Le serveur REFUSE de démarrer en `NODE_ENV=production` si l'un de ces secrets
manque (fail-fast, DEC audit 2026-12-30) :

- 🔲 `NODE_ENV=production`
- 🔲 `MONGO_URI` — cluster de PRODUCTION (≠ base de dev), utilisateur Mongo dédié aux droits minimaux
- 🔲 `JWT_SECRET` — long (64+ caractères), généré aléatoirement, jamais réutilisé d'ailleurs
- 🔲 `TURNSTILE_SECRET_KEY` — clé Cloudflare Turnstile de production
- 🔲 `MOBUPAY_WEBHOOK_SECRET` + clés MobuPay de PRODUCTION (sortir du sandbox)
- 🔲 `CLIENT_URL` et `PUBLIC_SERVER_URL` — URLs publiques réelles (https)
- 🔲 `SMTP_HOST/PORT/USER/PASS` + `EMAIL_FROM` — compte d'envoi transactionnel
- 🔲 `CLAUDE_KEY` — clé API de production avec limite de dépense configurée chez Anthropic
- 🔲 `MAPBOX_TOKEN` — token public restreint au domaine de production (réglage Mapbox « URL restrictions »)
- 🔲 `PROMO_SMTP_KEY` — clé de chiffrement dédiée (sinon dérivée de JWT_SECRET)
- 🔲 `VAPID_PUBLIC_KEY/PRIVATE_KEY/SUBJECT` — push web (npm run push:keys)
- 🔲 `BACKUP_ENABLED=true`, `BACKUP_KEEP=7` — sauvegarde quotidienne automatique
- ⚠ `DNS_SERVERS` : spécifique à la box locale — NE PAS reporter en production sauf besoin avéré.

Vérification : la page `/admin/health` affiche la présence de chaque secret (✓/✕).

## 2. Hébergement et HTTPS

- 🔲 Nom de domaine définitif (le nom « DeckLab » est provisoire — CLAUDE.md §1 ; vérifier la disponibilité de la marque avant d'acheter le domaine).
- 🔲 HTTPS obligatoire de bout en bout (certificat auto-renouvelé type Let's Encrypt). HSTS est déjà envoyé par le serveur en production ✅.
- 🔲 Reverse proxy (Caddy/Nginx) devant Node : `trust proxy` est déjà activé ✅ — le rate limiting verra les vraies IP via X-Forwarded-For.
- 🔲 Process manager : pm2 (`pm2 start backend/server.js`) ou service systemd — redémarrage automatique en cas de crash (les handlers SIGTERM/uncaughtException sont en place ✅).
- 🔲 Build frontend servi statiquement : `cd frontend && npm run build`, servir `frontend/build` (proxy CRA = dev uniquement).
- 🔲 Le dossier `uploads/` doit être persistant ET inclus dans la stratégie de sauvegarde (les sauvegardes Mongo n'emportent pas les fichiers).

## 3. E-mails : délivrabilité

- 🔲 SPF : enregistrement TXT du domaine autorisant le serveur SMTP utilisé.
- 🔲 DKIM : activer la signature chez le fournisseur SMTP et publier la clé.
- 🔲 DMARC : TXT `_dmarc` (commencer en `p=none` avec rapport, durcir ensuite).
- 🔲 Adresse `EMAIL_FROM` sur le domaine réel (pas de gmail.com en expéditeur).
- 🔲 Tester la délivrabilité (mail-tester.com) : inscription, reset, reçu de paiement, newsletter.

## 4. Base de données

- ✅ Index (géospatial, texte, TTL notifications 90 j) déclarés dans les modèles.
- ✅ Sauvegarde : `npm run db:backup` manuel + balayage quotidien si `BACKUP_ENABLED=true` (rotation `BACKUP_KEEP`).
- 🔲 COPIER les sauvegardes HORS de la machine (cron rclone/rsync vers un cloud ou l'option de backup de l'hébergeur). Une sauvegarde locale ne protège pas d'une panne disque.
- 🔲 Atlas : restreindre l'accès réseau à l'IP du serveur (pas de 0.0.0.0/0), activer les sauvegardes Atlas si le palier le permet.
- 🔲 Faire UN test de restauration avant l'ouverture (importer un dossier backups/ dans une base vierge).

## 5. Comptes et contenus

- 🔲 Supprimer/désactiver les comptes de démo (docs/COMPTES-DEMO.md) ou changer tous leurs mots de passe.
- 🔲 2FA activée sur TOUS les comptes admin/superadmin (bannière de rappel en place ✅).
- 🔲 Renseigner le vendeur légal : clé Setting `legal.seller` (raison sociale, adresse, RIDET) — apparaît sur les factures PDF.
- 🔲 Relire les pages légales (/legal/*) : mentions, CGU, confidentialité — faire valider la conformité du module avis/paiements (CLAUDE.md §5.7) par un juriste avant l'ouverture publique.
- 🔲 Vérifier qu'aucune donnée fictive n'est présentée comme réelle (CLAUDE.md §11).

## 6. Surveillance

- ✅ Page /admin/health : ping Mongo, secrets, balayages, mémoire, uptime.
- 🔲 Uptime externe (UptimeRobot ou équivalent) sur `GET /api/health` + alerte e-mail.
- 🔲 Consulter les journaux pm2/systemd ; prévoir une rotation des logs.
- 🔲 Surveiller la consommation API Claude (console Anthropic) et MobuPay.

## 7. Juste avant l'ouverture

- 🔲 `npm test` vert, build CRA sans warning.
- 🔲 Parcours complet en conditions réelles : inscription → vérification e-mail → abonnement (petit montant réel) → facture reçue → remboursement test.
- 🔲 Webhook MobuPay de production pointé sur `https://<domaine>/api/payments/webhook` et vérifié.
- 🔲 Sitemap/SEO : vérifier `GET /sitemap.xml` et les métadonnées serveur en production.
- 🔲 Tester le site sur mobile réel (iOS + Android), y compris le push web.
