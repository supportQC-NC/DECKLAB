// backend/data/legalTemplates.js — modèles de documents légaux (DEC-043).
// ⚠️ CE SONT DES MODÈLES : les champs [À COMPLÉTER] doivent être renseignés
// par le propriétaire et l'ensemble VALIDÉ PAR UN PROFESSIONNEL DU DROIT
// avant toute mise en production. Éditables dans Administration → Paramètres
// (clés legal.mentions, legal.cgu, legal.cgv).

export const MENTIONS = `# Mentions légales

> ⚠️ Modèle à compléter et à faire valider juridiquement avant publication.

## Éditeur du site

Le site DeckLab (ci-après « le Site ») est édité par :

- **Dénomination / Nom** : [À COMPLÉTER — société ou entrepreneur individuel]
- **Forme juridique** : [À COMPLÉTER]
- **Siège social / adresse** : [À COMPLÉTER]
- **Immatriculation (RCS / RIDET)** : [À COMPLÉTER — en Nouvelle-Calédonie : numéro RIDET]
- **Contact** : [À COMPLÉTER — adresse e-mail de contact]
- **Directeur de la publication** : [À COMPLÉTER]

## Hébergement

- **Hébergeur** : [À COMPLÉTER — nom, raison sociale]
- **Adresse** : [À COMPLÉTER]
- **Site** : [À COMPLÉTER]

## Propriété intellectuelle

L'ensemble des contenus originaux du Site (textes des formations, outils, interface, logos, illustrations) est protégé par le droit d'auteur. Toute reproduction non autorisée est interdite. Les marques, visuels et contenus appartenant à des tiers restent la propriété de leurs titulaires respectifs.

## Données personnelles

Les données collectées (compte, profil, progression, avis, newsletter) sont utilisées uniquement pour le fonctionnement du Site. Conformément à la réglementation applicable en matière de protection des données (loi « Informatique et Libertés » et, le cas échéant, RGPD), vous disposez de droits d'accès, de rectification et de suppression de vos données : exercez-les à [À COMPLÉTER — e-mail de contact]. La suppression de compte peut être demandée à la même adresse.

## Cookies

Le Site utilise uniquement des cookies et stockages locaux **strictement nécessaires** à son fonctionnement : cookie de session (connexion sécurisée) et préférences locales (langue, bannière d'information). Aucun cookie publicitaire ou de pistage tiers n'est utilisé. Ces cookies essentiels ne requièrent pas de consentement, conformément à la réglementation.

## Signalement de contenus

Tout contenu illicite peut être signalé via les boutons « Signaler » présents sur le Site ou à [À COMPLÉTER — e-mail de contact].`;

export const CGU = `# Conditions Générales d'Utilisation (CGU)

> ⚠️ Modèle à compléter et à faire valider juridiquement avant publication.

**Dernière mise à jour : [À COMPLÉTER]**

## 1. Objet

Les présentes CGU encadrent l'utilisation de la plateforme DeckLab : formations DJ, outils, cartographie des établissements, avis professionnels, mise en relation (booking) et services associés. L'utilisation du Site vaut acceptation des présentes.

## 2. Compte utilisateur

- L'inscription requiert une adresse e-mail valide et vérifiée.
- Vous êtes responsable de la confidentialité de vos identifiants et des actions réalisées depuis votre compte.
- Un utilisateur ne peut pas s'attribuer de rôle d'administration. Les comptes peuvent être désactivés en cas de violation des présentes.

## 3. Comportements interdits

Sont notamment interdits : les propos diffamatoires, injurieux ou discriminatoires ; le harcèlement ; les faux avis et la manipulation de notes ; l'usurpation d'identité ; l'extraction massive de données ; toute tentative d'intrusion ou de contournement des mesures de sécurité ; la publication de contenus contrefaisants.

## 4. Contenus publiés par les utilisateurs (dont avis professionnels)

- Les avis doivent relater une **expérience réelle, factuelle et vérifiable**. La distinction entre faits rapportés et opinions doit être respectée.
- Les établissements disposent d'un droit de réponse. Les avis peuvent être signalés et modérés ; un avis manifestement illicite ou contraire aux présentes peut être retiré, de manière motivée et journalisée.
- **Aucun paiement ne permet de supprimer un avis légitime ou de modifier une note.**
- En publiant un contenu, vous accordez à DeckLab une licence non exclusive d'affichage de ce contenu sur le Site.
- Les justificatifs transmis à la modération restent confidentiels et ne sont jamais publiés.

## 5. Formations et outils

- Les formations, quiz et outils sont fournis à des fins pédagogiques et d'aide à la pratique ; les résultats des outils d'analyse (BPM, tonalité, loudness…) sont des **estimations**.
- Les outils fonctionnant localement dans le navigateur n'envoient pas vos fichiers audio au serveur, sauf mention contraire explicite (ex. séparation de stems).

## 6. Mise en relation DJ / établissements

DeckLab est un intermédiaire technique : la plateforme n'est partie à aucun contrat conclu entre DJs et établissements et ne garantit ni la conclusion, ni l'exécution, ni le paiement des prestations. Les utilisateurs contractent sous leur seule responsabilité.

## 7. Responsabilité

DeckLab s'efforce d'assurer la disponibilité et l'exactitude du Site sans pouvoir les garantir. La plateforme est fournie « en l'état » ; la responsabilité de l'éditeur ne saurait être engagée pour les dommages indirects, la perte de données liée à un cas de force majeure, ou les contenus publiés par les utilisateurs avant leur modération.

## 8. Données personnelles

Voir les Mentions légales. Les demandes d'exercice de droits s'adressent à [À COMPLÉTER — e-mail].

## 9. Modification des CGU

DeckLab peut faire évoluer les présentes CGU ; les utilisateurs seront informés des modifications substantielles. La poursuite de l'utilisation vaut acceptation.

## 10. Droit applicable et litiges

Les présentes sont soumises au droit applicable en [À COMPLÉTER — ex. Nouvelle-Calédonie / France]. En cas de litige, une solution amiable sera recherchée avant toute action. Juridiction compétente : [À COMPLÉTER].`;

export const CGV = `# Conditions Générales de Vente (CGV)

> ⚠️ Modèle à compléter et à faire valider juridiquement avant publication.

**Dernière mise à jour : [À COMPLÉTER]**

## 1. Objet

Les présentes CGV s'appliquent aux services payants de DeckLab : **abonnements** (DJ et établissements) et **packs de crédits IA**. Le vendeur est : [À COMPLÉTER — identité de l'éditeur, cf. Mentions légales].

## 2. Prix

Les prix sont affichés sur le Site en euros (EUR) et facturés en francs Pacifique (XPF) au taux de parité fixe en vigueur (1 000 XPF = 8,38 EUR), toutes taxes applicables comprises. [À COMPLÉTER — régime de TVA/TGC applicable]. DeckLab peut faire évoluer ses prix ; les abonnements déjà payés n'en sont pas affectés pour leur période en cours.

## 3. Commande et paiement

Le paiement s'effectue en ligne par carte bancaire via le prestataire de paiement sécurisé MobuPay. L'abonnement ou les crédits sont activés dès confirmation de l'encaissement par le prestataire.

## 4. Abonnements

- Les abonnements sont conclus pour une durée de **30 jours**, **sans reconduction tacite** : à l'échéance, l'accès aux avantages cesse sauf renouvellement volontaire. Un rappel est envoyé avant l'échéance.
- Chaque offre donne accès aux fonctionnalités décrites sur la page des offres au jour de la souscription, ainsi qu'à un volume mensuel de crédits IA inclus.
- Le changement d'offre prend effet immédiatement pour la nouvelle période payée.

## 5. Crédits IA

- Les crédits inclus dans un abonnement se renouvellent tous les 30 jours et ne se reportent pas.
- Les **packs de crédits achetés** sont débités à l'utilisation et **n'expirent pas**.
- En cas d'échec technique d'un traitement (ex. séparation de stems échouée), les crédits débités sont automatiquement remboursés sur le solde.
- Les crédits n'ont aucune valeur monétaire, ne sont pas transférables et ne peuvent être convertis en espèces.

## 6. Droit de rétractation

Les services sont des contenus et services numériques fournis immédiatement après paiement. En validant l'achat, l'utilisateur demande l'exécution immédiate du service et **renonce expressément à son droit de rétractation** dans la mesure permise par la réglementation applicable. [À COMPLÉTER — vérifier le régime local applicable].

## 7. Remboursements

Hors cas prévus à l'article 5 (échec technique) et obligations légales, les sommes versées ne sont pas remboursables. En cas de dysfonctionnement majeur imputable à DeckLab, contactez [À COMPLÉTER — e-mail] : chaque situation sera examinée de bonne foi.

## 8. Résiliation — manquements

En cas de violation grave des CGU (fraude, faux avis, abus), DeckLab peut suspendre ou résilier un compte ; les sommes déjà versées restent acquises dans la mesure permise par la loi.

## 9. Support et réclamations

Support : [À COMPLÉTER — e-mail]. Médiation / règlement amiable : [À COMPLÉTER]. Droit applicable et juridiction : voir CGU.`;

export default { MENTIONS, CGU, CGV };
