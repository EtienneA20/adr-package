# Plan de réalisation — @etiennea20/adr-shape

Chaque phase se termine par la « définition de terminé » du `CLAUDE.md` racine (TSDoc, tests, `SKILLS.md`, skills régénérés, pages de doc, changeset, toutes les commandes de contrôle au vert), plus la vérification des tailles et du tree-shaking. Une branche et une PR par phase (`feat/adr-shape-<phase>`). Ne passer à la phase suivante qu'après validation.

Chaque phase commence par la **conception de l'API publique** (signatures TypeScript et TSDoc) soumise à validation avant d'implémenter.

## Phase 0 — Socle du package

- **Valider d'abord la liste des dépendances** (`CLAUDE.md` du package, « Dépendances ») : aucune installation sans accord.
- `packages/adr-shape` sur le modèle d'`adr-react` : `package.json` (exports par sous-chemin, peerDependencies optionnelles, `sideEffects: false`, `files`, `bin`, `publishConfig`, `repository`), `tsconfig.json`, `tsdoc.json`, `eslint.config.js` (`preset: "react"`, `optionalPeers`), `vitest.config.ts` (environnements et seuils par motif), `tsup.config.ts` (deux configurations : avec et sans bannière `"use client"`).
- Squelette de chaque sous-chemin avec un export de test, vérification qu'importer le point principal n'embarque aucune dépendance.
- `fast-check`, `vitest bench`, size-limit.
- `SKILLS.md` (format strict de la racine), `bin/install-skills.mjs` généré par `pnpm run install:skills`, README.
- Section `docs/shape/` dans `apps/docs` (présentation, page skill), `typedocPlugin` préparé (`ReactLiveScope` : chaque sous-chemin y entre avec son premier export).
- Changeset initial (`minor`).

**Validation** : build ESM + CJS + types de tous les sous-chemins ; un projet de test importe chaque sous-chemin en ESM et CJS ; importer le point principal n'embarque aucune peerDependency ; le cœur ne porte pas `"use client"`.

## Phase 1 — Cœur géométrique

- Unités, vecteurs, tolérances, ancres, tracés, contours avec trous, points nommés, plages de bords.
- Évaluation, découpe, aplatissement adaptatif, mesures, boîtes englobantes, aires, orientation.
- Validation (auto-intersection, trous, orientation) avec problèmes localisés.
- Opérations d'édition pures (insertion, suppression avec ajustement, types d'ancres, symétrie, échelle, redimensionnement par cote cible), décalage, ajustement d'une polyligne en Bézier.

**Validation** : 100 % de couverture, tests par propriétés sur tous les invariants, benchmarks dans les budgets.

## Phase 2 — Document, schéma, historique, SVG

- Pièces, assemblage par ancrage de points nommés, document, sérialisation déterministe.
- `./schema` : schémas Zod, validation, système de migrations.
- Commandes sérialisables, historique avec regroupement.
- Import / export SVG 1:1 (et cotes en option).

**Validation** : aller-retour SVG sans perte à la tolérance près (tests par propriétés), migrations testées.

## Phase 3 — Éditeur 2D headless

- `./react` : `useShapeDocument`, `useSelection`, `useHistory`, `useViewport`, `useSnapping`, `useShortcuts`, contexte de l'éditeur.
- `./react-konva` : `ShapeCanvas` (pièces, ancres, poignées, grille, règles, guides d'aimantation, problèmes de validation), outils sélection / déplacement / ajout / suppression / conversion d'ancre, pointeur unifié, zoom et déplacement, navigation clavier et annonces `aria-live`.
- Cotes (affichage, cotes pilotantes), calque de référence avec calibration.
- Démo minimale dans `apps/docs`.

**Validation** : tests des hooks, e2e Playwright dans `apps/docs` (dessiner, déplacer au clavier, annuler, cote pilotante), budget de 60 images/s mesuré.

## Phase 4 — Interface MUI et configurateur

- `./mui` : `ShapeEditor`, barre d'outils, inspecteur numérique, panneau de cotes, liste des pièces, réglages de grille, panneau d'image de référence, panneau de validation, menu d'export ; thème du canevas dérivé du thème MUI, clair / sombre ; locales anglaise et française.
- `useConfigurator` (headless) et `ConfiguratorStepper` (MUI), adaptateur de brouillon.
- Réutilisation d'`adr-react` là où c'est pertinent (lire la skill `adr-ui-design`).

**Validation** : audit d'accessibilité (axe) sans erreur, e2e d'un configurateur à trois étapes.

## Phase 5 — Volume et 3D

- `./mesh` : triangulation avec trous, épaisseur de base, profils de bord (préréglages + personnalisé), champ d'épaisseur, sections balayées / loft avec rééchantillonnage, UV en mm, groupes de matériaux, maillage étanche, aide Web Worker, export STL / GLB.
- `./three` et `./react-three` : conversion, matériaux PBR, `ShapeViewer`, vues prédéfinies, capture PNG.
- Vue en coupe 2D et `EdgeProfileEditor` (MUI).

**Validation** : tests d'étanchéité et de normales sur des formes générées aléatoirement, captures de référence des trois démos, budget de génération respecté.

## Phase 6 — Matériaux, textures, formats de fabrication

- Description des matériaux, motifs de surface le long d'un bord, catalogue, `MaterialPicker`.
- `./texture` et `./texture-node` : recadrage, raccord sans couture, égalisation, cartes de normales / rugosité, variantes.
- Import / export DXF, gabarit imprimable multipage avec calibration, export PNG.

**Validation** : fichiers DXF ouverts sans erreur dans un logiciel de référence (LibreCAD ou équivalent, vérification documentée), gabarit imprimé à 100 % conforme au carré de calibration.

## Phase 7 — Démos de référence et documentation

- Trois démos complètes dans `apps/docs` : couteau, corps de guitare, plaque découpée.
- Guides, référence d'API, skills Claude.
- Revue finale de l'API : cohérence des noms, exports inutiles retirés, dépréciations.

**Validation** : les trois démos n'utilisent que l'API publique, sans contournement ; un développeur peut créer un éditeur minimal en suivant la prise en main.

## Phase 7.5 — Éléments génériques remontés dans adr-react et adr-misc

- Ce qu'adr-shape et ses démos recodaient en privé, et qui sert à toute application, passe dans
  `adr-misc` (raccourcis clavier) et `adr-react` (champs validés à la sortie, curseur, bouton
  icône à infobulle, section titrée, téléchargement, hook de raccourcis).
- adr-shape s'en sert à la place de ses copies privées ; son API publique ne change pas.

**Validation** : plus de copie privée de ces éléments dans adr-shape ; chaque ajout a sa page de
documentation, son entrée dans le skill de son package et ses tests.

## Phase 8 — Publication

- Revue de sécurité des imports, tailles finales : bilan dans `docs/api/phase-8.md`.
- Publication par le flux habituel du monorepo (changesets → PR « chore: version des packages » → `release.yml`), en `0.x`, puis itérations jusqu'à la `1.0.0` après une utilisation réelle (ex. intégration future dans le site de coutellerie).
