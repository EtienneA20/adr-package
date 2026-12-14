# Décisions : `@etiennea20/adr-shape`

Une entrée datée par décision structurante : contexte, choix, alternatives écartées, statut.

## D-001 : langue de la documentation publique (2026-12-11, validée le 2026-12-13)

- Contexte : Etienne souhaitait une documentation publique en anglais pour toucher d'autres
  développeurs ; le monorepo impose le français (README, `SKILLS.md`, pages de doc, messages
  d'erreur), et ses scripts analysent `SKILLS.md` avec des libellés français.
- Choix par défaut en attendant : **français partout**, comme les autres packages.
- Alternative : README et section `docs/shape/` en anglais, `SKILLS.md`, TSDoc et erreurs en
  français (les scripts restent compatibles, mais la doc devient bilingue).
- Statut : tranché le 2026-12-13 : documentation « comme les autres packages », donc **français
  partout**.

## D-002 : nom du package (2026-12-11, validée)

- `@etiennea20/adr-shape`.

## D-003 : un seul package à sous-chemins (2026-12-11, validée)

- Un package npm, un sous-chemin par groupe de peerDependencies optionnelles, sur le modèle
  d'`adr-react`. Alternatives écartées : deux ou trois packages séparés.

## D-004 : composants headless + interface MUI (2026-12-11, validée)

- Hooks et canevas sans style imposé (`/react`, `/react-konva`, `/react-three`), interface prête
  à l'emploi dans `/mui` qui s'appuie sur `adr-react`.

## D-005 : développement indépendant du site de coutellerie (2026-12-11, validée)

- adr-shape est développé et publié comme un projet à part ; l'intégration éventuelle dans le
  site de coutellerie se fera plus tard, sur une branche dédiée de ce site.

## D-006 : dépendances installées au fil des phases (2026-12-13, validée)

- Contexte : la phase 0 devait valider la liste des dépendances du `CLAUDE.md` du package.
- Choix : liste validée, mais chaque phase n'installe que ce qu'elle utilise (tableau
  « Dépendances » du `CLAUDE.md`). Phase 0 : `fast-check`, `size-limit`,
  `@size-limit/preset-small-lib` (devDependencies).
- Alternative écartée : tout installer dès la phase 0 (installation lourde inutilisée : three,
  drei, sharp et son binaire natif).

## D-007 : sous-chemins créés vides dès la phase 0 (2026-12-13, validée)

- Choix : les dix sous-chemins (`exports`, tsup, typedoc, portée des démos) existent dès la
  phase 0 avec un `index.ts` vide ; le build valide ainsi les deux configurations tsup.
- Alternatives écartées : créer chaque sous-chemin dans sa phase ; un export temporaire par
  sous-chemin (API factice à retirer).

## D-008 : publication retenue jusqu'à la phase 8 (2026-12-13, validée)

- Contexte : la PR « chore: version des packages » est commune ; un changeset `minor` en
  phase 0 publierait un package vide à la prochaine release d'un autre package.
- Choix : `@etiennea20/adr-shape` dans `ignore` de `.changeset/config.json`, un changeset vide
  par PR ; la phase 8 retire `ignore` et ajoute le changeset `minor`.
- Alternatives écartées : publier en 0.x dès la phase 0 ; `private: true` (les scripts de
  skills et `check:skills` ignorent les packages privés).

## D-009 : couleur de section violette (2026-12-13, validée)

- Choix : accent `EAdrAccent.SHAPE` ajouté à `adr-react` (changeset `minor`), au skill
  `adr-ui-design` et à `apps/docs`. Clair : `#6b3fb0` (texte 6,6:1 sur `--adr-bg`), survol
  `#5c3598`, teinté `#ece4f6`, texte sur l'aplat `#fff`. Sombre : `#b69cf2` (7,9:1), survol
  `#c4aff5`, teinté `#2a2238`, texte sur l'aplat `#171412`.
- Le violet reste distinct du bleu d'adr-react (teinte ~265° contre ~217°).

## D-010 : budgets de taille provisoires (2026-12-13, en attente)

- Seul le budget du cœur est fixé par la spécification (< 25 kB minifié + gzip). Les autres
  budgets de `.size-limit.json` (sous-chemins) sont provisoires, à confirmer à la fin de la
  phase qui remplit chaque sous-chemin.

## D-011 : positions sur un tracé par id d'ancre (2026-12-13, validée)

- Choix : `IPathLocation = { anchorId, t }` (segment sortant de l'ancre). Chaque ancre a un id
  stable, unique dans son contour. Les opérations qui changent la topologie renvoient
  `remapLocation` pour reporter points nommés, plages et cotes.
- Alternatives écartées : index de segment + t (renumérotation à chaque insertion) ; abscisse
  curviligne (tout glisse à la moindre modification de forme).

## D-012 : cubiques seules, avec origine d'arc (2026-12-13, validée)

- Choix : les tracés ne contiennent que des Bézier cubiques. Les fonctions qui créent un arc ou
  un cercle posent sur chaque segment concerné une métadonnée `IArcOrigin` (centre, rayon,
  angles) ; l'export DXF s'en sert pour sortir de vrais ARC / CIRCLE, sans détection
  heuristique. Toute modification d'une ancre ou d'une poignée de ces segments supprime la
  métadonnée : le segment redevient une cubique ordinaire (SPLINE ou polyligne à l'export).
- Test par propriétés exigé : quand la métadonnée est présente, elle correspond à la géométrie
  à la tolérance près.
- Alternative écartée : arcs natifs (deux types de segment dans tous les algorithmes).

## D-013 : phase 1 en une seule PR (2026-12-13, validée)

- Une PR, découpée en commits par catégorie (limite de lint-staged sous Windows).

## D-014 : relecture de l'API dans un fichier du dépôt (2026-12-13, validée)

- La proposition d'API de chaque phase est écrite dans `docs/api/phase-<n>.md`, relue dans la
  PR, puis conservée comme trace de conception.

## D-015 : catégorie `create` séparée de `path` (2026-12-13, à valider dans la PR)

- Choix : les fabriques (`createAnchor`, `createPath`, `createContour`, `createPolylinePath`,
  `createRectanglePath`, `createArcPath`, `createCirclePath` et leurs options) forment la
  catégorie `src/create/`. `path` garde le modèle, les positions et l'échantillonnage.
- Raison : `path` aurait compté plus de trente exports ; il en garde 19, et `measure` 18. Les
  deux dépassent encore la quinzaine du `CLAUDE.md` : une division plus fine reste à trancher
  (voir `docs/api/phase-1.md`, § 16).

## D-016 : benchmarks sur le code construit (2026-12-13, à valider dans la PR)

- Choix : les `*.bench.ts` importent le package par son nom, donc `dist/` (`pnpm bench`
  construit d'abord avec tsup). `paths` de `tsconfig.json` ramène ce nom aux sources pour le
  typage et le lint, sans build préalable. Chaque benchmark vérifie son budget.
- Raison : sur les sources, le module runner de Vitest 5 passe chaque appel entre modules par
  un accesseur ; les temps mesurés étaient 2 à 5 fois ceux du code réellement publié.
- Alternatives écartées : désactiver `experimental.viteModuleRunner` (Node natif ne résout pas
  les imports sans extension des sources) ; copier chaque fonction dans une variable locale
  (ne supprime que l'accesseur de l'appel de tête, pas ceux des appels internes).
