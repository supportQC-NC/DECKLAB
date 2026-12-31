# DeckLab Library Manager — application desktop (§4.3, DEC-093)

Application Windows (Electron) d'analyse de bibliothèque musicale LOCALE :
tout tourne sur la machine, **aucune requête réseau** — vos fichiers ne la
quittent jamais.

## Fonctionnalités (v0.1.0)

| Onglet | Contenu |
|---|---|
| **Bibliothèque** | Scan récursif du dossier choisi, lecture des tags (music-metadata), analyse **BPM + clé Camelot** des morceaux qui n'en ont pas (mêmes algorithmes que les DJ Tools web, via Web Audio), recherche. |
| **Doublons** | Doublons STRICTS (taille → empreinte partielle → SHA-1 complet). Rien n'est supprimé : « Afficher dans l'explorateur » et vous décidez. |
| **Suspects** | Fichiers vides/tronqués, entête incohérente avec l'extension, double extension, **exécutable déguisé en audio** (signature MZ). Signalés seulement. |
| **Rangement** | Plans : dossiers par artiste, artiste/album, clé Camelot, ou renommage « Artiste - Titre ». **Dry-run d'abord**, application par déplacement/renommage uniquement (jamais de suppression), journal `.decklab-journal.json` + **Annuler**. |
| **Exports** | Playlist M3U8, CSV (anti-injection tableur), **Rekordbox XML** (chemins absolus — import direct), **Serato .crate** (binaire, à poser dans `_Serato_/Subcrates/`). |
| **Surveillance** | Dossier de téléchargements surveillé : chaque nouveau fichier audio apparaît avec « Déplacer vers la bibliothèque ». |
| **Sauvegarde** | Copie additive vers un dossier choisi (reprise rapide : les fichiers déjà copiés à la même taille sont ignorés). |

Interface FR/EN (bouton en haut à droite), charte Néon Club.

## Installation (par le propriétaire du projet — CLAUDE.md §3)

Dépendances à installer **manuellement** :

```bash
cd desktop
npm install          # electron (runtime), electron-builder (packaging), music-metadata (tags)
```

- `electron` : moteur de l'application de bureau.
- `electron-builder` : fabrique l'installeur Windows (NSIS).
- `music-metadata` : lecture des tags ID3/FLAC/MP4 en pur JavaScript —
  **facultative au fonctionnement** : sans elle, l'application se replie sur
  l'analyse des noms de fichiers « Artiste - Titre ».

## Lancer / tester / packager

```bash
npm start            # lance l'application en développement
npm test             # 7 tests de la logique lib/ (tournent SANS electron)
npm run dist         # construit l'installeur Windows dans desktop/dist/
```

## Sécurité

- Renderer **sandboxé** (`contextIsolation`, pas de Node côté interface) :
  seuls les canaux IPC du préload sont accessibles.
- Toute lecture de fichier est refusée **hors de la bibliothèque choisie**.
- Les fichiers suspects sont signalés, **jamais ouverts ni exécutés**.
- Aucune suppression, nulle part : déplacements journalisés et annulables.

## Distribution (décision DEC-093)

Pas de licence intégrée en v1 : l'accès se contrôle à la DISTRIBUTION
(lien de téléchargement réservé aux abonnés DJ Plus/Pro sur le site).
Une authentification DeckLab dans l'application pourra être étudiée ensuite.
