# Proposition : phase 7.5 (éléments génériques remontés dans adr-react et adr-misc)

Statut : **validée** le 2026-12-17 (D-067, D-068).

En codant adr-shape et ses démos, plusieurs éléments génériques ont été recodés en privé :
champs validés à la sortie, bouton icône à infobulle, section de panneau, raccourcis clavier,
téléchargement d'un fichier. Ils servent à toute application : ils passent dans `adr-misc`
(code pur) et `adr-react` (React et MUI), qu'adr-shape utilise ensuite.

## 1. adr-misc : catégorie `keyboard`

Code pur, utilisable aussi côté serveur (aide affichée, documentation des raccourcis).

| Élément                                                                 | Rôle                                                                                                         |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `parseShortcut`                                                         | Analyse `"mod+shift+z"` : modificateurs `mod` (Ctrl ou Cmd), `ctrl`, `meta`, `shift`, `alt`, puis la touche. |
| `matchShortcut`                                                         | Vrai si une frappe (`KeyboardEvent` ou équivalent) correspond à un raccourci.                                |
| `findShortcut`                                                          | Action d'une table de liaisons (`{ undo: ["mod+z"], redo: ["mod+shift+z", "mod+y"] }`) qui correspond.       |
| `formatShortcut`                                                        | Texte affiché : « Ctrl+Maj+Z », ou « ⇧⌘Z » pour un clavier Apple.                                            |
| `IShortcut`, `IKeyStroke`, `ShortcutBindings`, `IFormatShortcutOptions` | Types associés.                                                                                              |

## 2. adr-react

| Élément                | Rangement                                     | Rôle                                                                                                                                                                |
| ---------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NumberField`          | `input` (`/mui`, nouvelle)                    | Champ numérique contrôlé hors formulaire : validé à la sortie ou sur Entrée, Échap rétablit, virgule ou point, unité, décimales, bornes, saisie illisible signalée. |
| `TextCommitField`      | `input`                                       | Même principe pour un texte (vide refusé sauf demande).                                                                                                             |
| `SliderField`          | `input`                                       | Curseur avec libellé et valeur affichée, validé au relâchement (souris ou clavier).                                                                                 |
| `TooltipIconButton`    | `actions`                                     | Bouton icône avec infobulle (même désactivé), nom accessible, état de bascule (`aria-pressed`). Utilisé par `RowActions`.                                           |
| `TitledSection`        | `content-display`                             | Zone d'interface nommée par son titre (`<section aria-labelledby>`), niveau de titre réglable, description, actions, carte bordée ou sans cadre.                    |
| `downloadBlob`         | `ui` (entrée principale)                      | Enregistre un `Blob` sous un nom. Utilisé par `downloadFile` et l'export CSV de `DataTable`.                                                                        |
| `useKeyboardShortcuts` | `keyboard` (`/keyboard`, nouveau sous-chemin) | Raccourcis clavier sur un élément ou la page, sans effet dans un champ de saisie ; s'appuie sur `findShortcut`.                                                     |

`TitledSection` et `RHFFormSection` ne se recouvrent pas : `RHFFormSection` groupe des champs
liés (`<fieldset>`, titre annoncé en entrant dans un champ), `TitledSection` délimite une zone
de l'écran (région nommée). Pour grouper des champs : `RHFFormSection` ; un panneau
`TitledSection` peut contenir un formulaire et ses `RHFFormSection`.

## 3. adr-shape

- `mui-shared` : `NumberField` devient une enveloppe du champ d'adr-react (conversion des
  unités de longueur, séparateur de la locale) ; `TextCommitField`, `IconAction` et
  `PanelSection` sont remplacés par leurs équivalents d'adr-react ; `fillText` par
  `interpolate` d'adr-misc.
- `/react` : `matchShortcut` privé remplacé par `findShortcut` d'adr-misc.
- `ExportMenu` : `downloadBlob`.
- Démo couteau : `SliderField` à la place du curseur écrit dans la démo.
- API publique inchangée ; peerDependencies : `@etiennea20/adr-misc` optionnelle (≥ 0.8) et
  `@etiennea20/adr-react` ≥ 0.7 (D-068).

## 4. Documentation, skills, versions

- Une page par élément dans `apps/docs` (démo live pour les composants et le hook, guide
  `keyboard` pour adr-misc), entrée dans `SKILLS.md` de chaque package, skills régénérés.
- Changesets : `minor` pour adr-react (0.7.0) et adr-misc (0.8.0) ; vide pour adr-shape.

## 5. Écartés

- Icônes publiques : un jeu d'icônes est une API à maintenir, pour un doublon petit.
- Stepper générique : le configurateur d'adr-shape est lié au document ; à reprendre si un
  second usage apparaît.
- Brouillon commun : stockage asynchrone (adr-shape) contre `Storage` synchrone (formulaires
  d'adr-react), l'unifier romprait l'API d'adr-react.
- Annonces `aria-live` : celles d'adr-shape vivent dans son store, hors de MUI.
- Lecteur XML de l'import SVG : surface de sécurité à maintenir pour un seul usage.
