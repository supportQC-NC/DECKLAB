# Comptes de démonstration DeckLab

Créés par `npm run demo:seed` (purge : `npm run demo:destroy`).
Toutes les données sont **fictives** et marquées « [DÉMO] » — à purger avant toute mise en production réelle.

**Mot de passe commun** : voir `backend/scripts/seedDemo.js` (constante `PASSWORD`, affichée aussi à la fin du seed).

| E-mail | Rôle | Abonnement | Ce que ce compte démontre |
|---|---|---|---|
| nova@demo.decklab.nc | DJ | **DJ Pro** | Page personnalisée (accroche + couleur cyan), badge PRO annuaire, sondages, messagerie amis, 200 crédits IA, participation au concours (en tête des votes), publications + sondage |
| lea@demo.decklab.nc | DJ | **DJ Plus** | Personnalisation (accent rose), publication « amis uniquement », participation concours, amie de nova/marco |
| marco@demo.decklab.nc | DJ | **Academy** | Accès formations complet, PAS de personnalisation de page (plan apprentissage), participation concours |
| kevin@demo.decklab.nc | DJ | **Gratuit** | Les limites : 2 publications/semaine, pas de sondage, pas de messagerie amis, personnalisation verrouillée ; demande d'ami en attente vers nova |
| club@demo.decklab.nc | Pro | — | Dashboard pro : fiches établissements, offres, candidatures reçues, stats |
| events@demo.decklab.nc | Pro | — | Second compte pro (multi-établissements) |
| modo@demo.decklab.nc | Modérateur | — | File de modération : signalement et revendication en attente |

## Données seedées

- 8 fiches établissements [DÉMO] sur la carte (Paris, Nice, Nouméa, Berlin, Lyon, Monaco), 5 offres de prestations, 4 candidatures (statuts variés).
- **Concours [DÉMO] en phase de VOTE** : 3 participations avec liens d'illustration (contenus tiers publics — lecteur intégré), 5 votes répartis. ⚠️ La page `/contest` affiche le concours ouvert/en vote le plus récent : clore ou purger la démo pour revoir votre vrai concours.
- **Communauté** : amitiés entre les 3 DJs, demande en attente de kevin → nova, demande en attente de **DJ Nova → votre compte superadmin** (répondez-y dans Communauté → Amis), 4 publications dont 1 sondage avec votes.
- 2 abonnés newsletter d'exemple.
- 1 revendication et 1 signalement en attente de modération.
