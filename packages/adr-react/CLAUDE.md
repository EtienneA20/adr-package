# CLAUDE.md : `@etiennea20/adr-react`

Complète le `CLAUDE.md` racine (à lire d'abord), puis lire `SKILLS.md` de ce package.

## Rôle

Composants React, hooks et utilitaires front, classés par catégorie, construits sur **MUI**
(≥ 9) et le skill `adr-ui-design`. Démo live de chaque composant dans `apps/docs` (section
adr-react).

## Build et points d'entrée

- tsup : ESM (`.js`) + CJS (`.cjs`) + types (`.d.ts` / `.d.cts`), bannière `"use client"` sur
  chaque fichier, `sideEffects: false`. Les peerDependencies (et leurs sous-modules) sont
  `external`.
- Points d'entrée (`exports` de package.json, `entry` de tsup.config.ts) :

| Spécificateur                         | Source                       | Catégories                                                            |
| ------------------------------------- | ---------------------------- | --------------------------------------------------------------------- |
| `@etiennea20/adr-react`               | `src/index.ts`               | ui, hooks, crud (aucune peerDependency)                               |
| `@etiennea20/adr-react/mui`           | `src/mui/index.ts`           | theme, actions, content-display, value-display, data-table, input     |
| `@etiennea20/adr-react/form`          | `src/form/index.ts`          | form-core, form-text, form-choice, form-file                          |
| `@etiennea20/adr-react/form-date`     | `src/form-date/index.ts`     | form-date (@mui/x-date-pickers, dayjs)                                |
| `@etiennea20/adr-react/fetch`         | `src/fetch/index.ts`         | fetch (axios, @tanstack/react-query)                                  |
| `@etiennea20/adr-react/http-snackbar` | `src/http-snackbar/index.ts` | http-snackbar (`@mui/material`, contrat ; ni axios ni TanStack Query) |
| `@etiennea20/adr-react/routing`       | `src/routing/index.ts`       | routing (@tanstack/react-router, contrat)                             |
| `@etiennea20/adr-react/permissions`   | `src/permissions/index.ts`   | permissions (@etiennea20/adr-misc/permissions)                        |
| `@etiennea20/adr-react/list`          | `src/list/index.ts`          | list (contrat, react-hook-form pour `useListState`)                   |
| `@etiennea20/adr-react/next`          | `src/next/index.ts`          | next (`next/navigation`, App Router)                                  |
| `@etiennea20/adr-react/keyboard`      | `src/keyboard/index.ts`      | keyboard (`@etiennea20/adr-misc` : raccourcis clavier)                |

- `src/mui/` et `src/form/` ne contiennent que l'`index.ts` du sous-chemin, qui réexporte ses
  catégories (comme `src/index.ts`). `fetch`, `routing` et `form-date` sont à la fois catégorie
  et sous-chemin, comme `list`, `next` et `keyboard`.
- Catégories **privées** (jamais réexportées par un point d'entrée, éléments `@internal`) :
  `src/icons/` (icônes SVG embarquées, pour éviter `@mui/icons-material`), `src/mui-shared/`
  (helpers MUI communs : `mergeSx`, mouvements de `motion`, `IconSwap`), `src/http-shared/`
  (`HttpNotifierContext`, lien entre `/fetch` et `/http-snackbar`), `src/form-shared/` (logique commune aux champs de
  plusieurs catégories : `textFieldPropsOf`, `useTextBuffer`, `textOf`) et `src/test-utils/`
  (réservé aux tests : `renderInForm` rend des champs dans un vrai `RHFForm`). Dans `data-table`,
  seuls `DataTable` et ses types (`data-table-types`) sont publics ; les autres dossiers sont
  internes (requête, filtre en mémoire aligné sur `applyCriteriaInMemory` d'adr-misc, barre d'outils).
- **Règle des sous-chemins** : une catégorie qui importe une peerDependency **optionnelle** a son
  propre sous-chemin et n'est **jamais** réexportée par `src/index.ts`. Sinon, un projet qui
  n'a pas installé cette dépendance casserait dès l'import du point d'entrée principal. ESLint
  l'impose (`optionalPeers` dans `eslint.config.js`).
- Ajouter un sous-chemin = modifier **ensemble** `exports` (package.json), `entry`
  (tsup.config.ts), `optionalPeers` (eslint.config.js), ce fichier, `SKILLS.md` et la portée
  des démos (`apps/docs/src/theme/ReactLiveScope`). Demander avant d'en créer un.

## Dépendances

- peerDependencies : `react` et `react-dom` (≥ 18) ; optionnelles : `@mui/material` (^9),
  `@emotion/react` et `@emotion/styled` (^11), `react-hook-form` (^7.55), `@mui/x-date-pickers`
  (^9), `dayjs` (^1.11), `@etiennea20/adr-misc` (≥ 0.6, < 1) et `zod` (^4, pour
  `@etiennea20/adr-misc/contract`), `axios` (≥ 1), `@tanstack/react-query` (≥ 5),
  `@tanstack/react-router` (^1.120), `next` (≥ 15). Toutes sont aussi en devDependencies pour les tests.
- Import d'un sous-module d'une peerDependency (`@mui/material/styles`) : l'ajouter à
  `optionalPeers` (ESLint compare le spécificateur exact). Préférer le barrel `@mui/material`.
- Pas de `@mui/icons-material` (19 Mo) ni de `@hookform/resolvers` : icônes dans `src/icons/`,
  résolveur Standard Schema maison.
- Ne pas ajouter de dépendance directe (`dependencies`) : tout ce qui touche React passe en
  peerDependency. Demander avant tout ajout.

## Catégories

| Dossier                | Contenu                                                                                         |
| ---------------------- | ----------------------------------------------------------------------------------------------- |
| `src/theme/`           | Thème MUI des conventions d'UI adr (`AdrThemeProvider`, `ColorModeToggle`)                      |
| `src/actions/`         | Confirmation (`ConfirmDialog`, `useConfirm`) et actions de ligne (`RowActions`)                 |
| `src/content-display/` | Affichage de contenu (états, listes de description, cartes, en-têtes)                           |
| `src/value-display/`   | Valeurs formatées par adr-misc (dates, nombres, montants, booléens)                             |
| `src/data-table/`      | `DataTable` relié au contrat de liste (tri, filtres, pagination…)                               |
| `src/input/`           | Champs contrôlés hors formulaire, validés à la sortie (`NumberField`, `SliderField`…)           |
| `src/form-core/`       | Formulaire, soumission, erreurs d'API, boutons, sections                                        |
| `src/form-text/`       | Champs de saisie de texte et de nombres                                                         |
| `src/form-choice/`     | Champs de choix (liste, cases, boutons radio, curseurs…)                                        |
| `src/form-file/`       | Champs de fichier (sélection, glisser-déposer, image)                                           |
| `src/form-date/`       | Champs de date et d'heure (sous-chemin `/form-date`)                                            |
| `src/ui/`              | Interface générique (boutons, accessibilité, mise en page…)                                     |
| `src/hooks/`           | Hooks génériques sans dépendance (ouverture, délai, stockage, presse-papiers)                   |
| `src/crud/`            | État des opérations CRUD sans requête (`useCrudDisclosure`, liste, détail)                      |
| `src/fetch/`           | Hooks `useHttp*` (Axios + TanStack Query), erreurs d'API (sous-chemin)                          |
| `src/http-snackbar/`   | `HttpSnackbarProvider`, `useSnackbar` : messages après chaque écriture `useHttp*` (sous-chemin) |
| `src/routing/`         | Listes reliées à l'URL avec TanStack Router (`useListQuery`) (sous-chemin)                      |
| `src/list/`            | `useUrlListQuery` et ses adaptateurs d'URL, `useListState` (sous-chemin)                        |
| `src/next/`            | Intégration à Next.js : `useNextUrlAdapter` (sous-chemin)                                       |
| `src/permissions/`     | `PermissionsProvider`, `useCan`, `Can` : masquer les actions interdites (sous-chemin)           |
| `src/keyboard/`        | `useKeyboardShortcuts` : raccourcis clavier (`matchShortcut` d'adr-misc) (sous-chemin)          |

Une catégorie n'est réexportée par son point d'entrée qu'avec son premier élément. Si un élément
de `crud` ou `hooks` a besoin d'une peerDependency optionnelle, il va dans la catégorie du
sous-chemin correspondant (ou on crée un sous-chemin, après accord) : par exemple
`useHttpCrudMutations` est dans `fetch`. Si une catégorie dépasse
une quinzaine d'éléments, proposer de la diviser.

## Composants : règles

- Composant = fonction nommée en `PascalCase`, props typées par une interface exportée
  `I<Composant>Props`, **chaque prop documentée** en TSDoc. Retour typé `ReactElement`.
- Hooks : `useXxx`, règles des hooks respectées (ESLint `react-hooks`).
- Accessibilité d'abord : éléments HTML natifs et rôles ARIA corrects (ESLint `jsx-a11y` en
  mode strict). Le nom accessible de chaque contrôle doit être testé.
- Composants des sous-chemins MUI : style uniquement par le thème (`createAdrTheme`) et `sx`,
  aucune couleur en dur (palette du thème : `primary`, `divider`, `text.secondary`…). Le point
  d'entrée principal (`ui`) reste sans dépendance CSS : styles inline minimaux ou `className`.
- Mode clair / sombre : jamais lu en JavaScript (`theme.palette.mode` vaut toujours `light`) ;
  utiliser les variables du thème (`theme.vars`) ou `theme.applyStyles("dark", …)`.
- Messages affichés à l'utilisateur en français, libellés surchargeables par une prop.
- Pas d'accès à `window` / `document` au chargement du module (compatibilité SSR) : uniquement
  dans des effets ou des gestionnaires d'évènements.

## Tests

- Vitest + jsdom + Testing Library (`vitest.setup.ts` charge `@testing-library/jest-dom/vitest`
  et démonte les rendus après chaque test).
- Interactions avec `userEvent.setup()` puis `await user.click(...)`, jamais `fireEvent`.
- Requêtes par rôle et nom accessible (`getByRole("button", { name: "…" })`) en priorité.
- Hooks : `renderHook` de `@testing-library/react`. Réseau : mocker axios / `fetch` avec `vi`
  (pour Axios, un `adapter` de test suffit). Hooks `useHttp*` : `createTestHttp(handler)` de
  `src/fetch/test-http/` (interne) fournit l'enveloppe TanStack Query + `HttpProvider` et la
  liste des requêtes reçues.

## Champs de formulaire : règles

- Composants de formulaire préfixés `RHF` (`RHFPercentField`, props `IRHFPercentFieldProps`).
- Un champ = `const fieldProps = useRHFFieldProps(props)` (valeurs par défaut et mode du
  `RHFFormProvider`), puis `useFormField(fieldProps)` + un composant MUI ; ses props étendent
  `IFieldBaseProps` (chemin `name` typé, `control` facultatif dans un `RHFForm`). Lire
  `fieldProps`, jamais `props`, dans le reste du composant. Pour un `TextField` :
  `textFieldPropsOf(props, state, overrides)` porte le comportement commun.
- La validation vient du **schéma** (`standardSchemaResolver`) : un champ gère la saisie et la
  présentation (clavier, mise en forme à la sortie du champ), jamais la règle d'acceptation.
- Valeur différente du texte affiché (nombre, SIRET) : `useTextBuffer` (pas de saut du curseur).
- Valeur d'un champ générique : la lire avec `textOf(field.value)` (son type est inconnu).
- Règles ESLint à anticiper : complexité ≤ 10 (les `??`, `?.` et valeurs par défaut des
  paramètres comptent), 60 lignes par fonction : extraire des sous-composants.
- Fusionner le `sx` du consommateur avec `mergeSx(base, sx)`.

## Pièges connus

- En CommonJS, chaque sous-chemin embarque sa copie des modules partagés (`splitting` ne vaut que
  pour l'ESM). Un contexte React lu par deux sous-chemins doit donc passer par un registre global
  (`Symbol.for`), comme `HttpNotifierContext`.
- Mouvements : toujours sous `MOTION_OK` (`src/mui-shared/motion`), car `AdrThemeProvider` peut être
  posé sans `CssBaseline`, qui neutralise sinon les animations.
- La bannière `"use client"` est ajoutée par tsup : ne pas l'écrire dans les sources. Elle
  s'applique à **tous** les sous-chemins, `/next` compris : une fonction destinée aux composants
  serveur de Next.js (layout, lecture des cookies) n'a pas sa place ici, elle deviendrait une
  référence client impossible à appeler côté serveur. Le layout lit le mode avec `parseColorMode`
  et `COLOR_MODE_KEY` d'adr-misc.
- `clip` est déprécié dans les types CSS : utiliser `clipPath`.
- `react.configs.flat` de eslint-plugin-react et jsx-a11y imposent ESLint 9 (pas 10).
- `AdrThemeProvider` passe `colorSchemeNode={null}` à MUI : sans cela, MUI réécrit lui-même
  l'attribut de mode de `<html>` et entre en conflit avec la bascule de l'application.
- jsdom : un `ArrayBuffer` créé par `TextEncoder` vient d'un autre contexte que la globale
  (`instanceof ArrayBuffer` est faux) ; tester l'étiquette `[object ArrayBuffer]`.
- `userEvent.setup()` installe un faux presse-papiers (`navigator.clipboard`) : le lire avec
  `readText()` dans les tests.

## Skill de conventions d'UI

`skills-src/adr-ui-design.md` est la source du skill `adr-ui-design` (commande
`adr-ui-design-skills`) : forme, mouvement, interaction, règles des composants. Il ne contient
**aucune couleur** et n'en contiendra jamais : la palette est choisie par chaque projet.
Il guide les applications qui utilisent le package (et `apps/docs`). `src/theme/` en est la
traduction pour MUI. Les couleurs par défaut du thème (`src/theme/adr-tokens/`) sont celles de la
documentation : elles se modifient avec `apps/docs/src/css/custom.css`, pas avec le skill.
Après modification : `pnpm run install:skills`, puis commiter
`.claude/skills/adr-ui-design/`.

## Élément de référence

`src/ui/visually-hidden/` : modèle à suivre (props documentées, TSDoc complet, tests de rendu,
d'interaction et d'accessibilité, entrées SKILLS.md du composant et de ses props). Pour un
composant MUI : `src/content-display/api-error-alert/`.
