# CLAUDE.md : `apps/docs`

Complète le `CLAUDE.md` racine (à lire d'abord).

## Rôle

Application Docusaurus **privée** (jamais publiée sur npm) : documentation des packages
dans une seule interface, avec un playground live pour `adr-react` (et les composants d'`adr-shape`).

| Section   | Dossier       | Contenu                                                                      |
| --------- | ------------- | ---------------------------------------------------------------------------- |
| Accueil   | `src/pages/`  | `index.tsx` (page React), composants dans `src/components/home/`             |
| adr-react | `docs/react/` | Une page `.mdx` par composant / hook, rangée par catégorie, avec démo live   |
| adr-nest  | `docs/nest/`  | Présentation, `guides/` (cas d'usage, application fictive), `api/` généré    |
| adr-misc  | `docs/misc/`  | Présentation, `guides/` (cas d'usage, application fictive), `api/` généré    |
| adr-shape | `docs/shape/` | Présentation, skill, `guides/` (cœur géométrique, démos live), `api/` généré |

## Commandes

- `pnpm dev` à la racine : construit les packages (`dev` dépend de `^build` dans
  `turbo.json`), puis les recompile en watch et sert la doc (http://localhost:3000), qui se
  recharge. En watch, tsup ne vide pas `dist/` (`clean: !options.watch`).
- `pnpm turbo run dev --filter=@etiennea20/docs` : doc seule, après un build des packages.
  `pnpm --filter @etiennea20/docs dev` lance Docusaurus **sans** construire les packages : la
  doc importe leurs `dist/`, un `dist/` périmé donne des erreurs d'import (sous-chemin absent,
  export introuvable).
- `pnpm --filter @etiennea20/docs build` : build statique dans `build/`.
- `pnpm --filter @etiennea20/docs e2e` : tests de bout en bout Playwright (`e2e/*.spec.ts`,
  Chromium) sur le build statique (`docusaurus serve`, port 3100) : faire `build` d'abord.
  Navigateur à installer une fois : `pnpm --filter @etiennea20/docs exec playwright install
chromium`. En CI : job « Build », tâche turbo `e2e` (après `build`).

## Règles

- **adr-react** : chaque composant public a sa page `docs/react/<categorie>/<element>.mdx`
  avec au moins une démo en bloc ` ```jsx live ` (pas de TypeScript dans les blocs live), le
  tableau des props et les cas où ne pas l'utiliser. Les exports de `@etiennea20/adr-react`
  et React (hooks compris) sont dans la portée des blocs live via
  `src/theme/ReactLiveScope/index.tsx`. Y sont aussi : les sous-chemins `./mui`, `./form`, `./form-date`, `./list`, `./keyboard`, `./http-snackbar` et `./permissions` (`./next` en est absent : ses hooks exigent le routeur de Next.js), les composants de
  `@mui/material` et `@mui/x-date-pickers`, react-hook-form, `z` (zod) et `@etiennea20/adr-misc/contract`. Un nouveau
  sous-chemin doit être ajouté explicitement à cette portée. Les démos sont thémées par
  `AdrThemeProvider` (posé par `src/theme/Root`, accent de la section, sans CssBaseline).
  `DemoForm` (`src/components/demo-form`, propre à la doc) enveloppe les démos de champs : formulaire,
  bouton « Envoyer » et valeurs affichées en direct.
- **adr-nest / adr-misc** : un guide par élément ou cas d'usage dans `docs/<section>/guides/`,
  avec un exemple d'utilisation dans une application **fictive** (par convention :
  « Bibliothèque »). La référence API (`docs/<section>/api/`) est **générée** par
  `docusaurus-plugin-typedoc` depuis le TSDoc à chaque `dev` / `build` : ne jamais l'éditer,
  elle est ignorée par Git et Prettier.
- **Exemples d'adr-nest** : le code des guides vient de l'application compilée et testée
  `apps/example-nest`. Un marqueur `{/* snippet: apps/example-nest/src/<fichier>.ts#<région> */}`
  précède le bloc de code ; `pnpm run sync:snippets` le remplit (ne pas l'éditer à la main),
  `--check` tourne en CI. Les pages sont commitées : le build (local, Docker) n'a pas besoin
  de l'exemple.
- **adr-shape** : règles dans `packages/adr-shape/CLAUDE.md` (« Documentation »). Chaque sous-chemin
  (sauf `/texture-node`) entre dans la portée des blocs live avec son premier export (un
  module vide fait échouer `import-x/namespace`) ; la référence API
  (`docs/shape/api/`) couvre les sous-chemins non React. Konva et WebGL ne s'exécutent pas au
  rendu serveur : démos dans `BrowserOnly` (un bloc live l'est déjà), et un sous-chemin importé
  dans la portée ne doit rien exécuter de navigateur au chargement (vérifié pour `/react` et
  `/react-konva`). Composants : `docs/shape/composants/`, une page par composant avec démo
  live ` ```jsx live noInline ` (plusieurs composants, puis `render(<Demo />)`). Chaque
  composant a son scénario e2e dans `e2e/` (pointeur, clavier, budget d'images par seconde).
- **Sous-chemins d'un package backend** (`@etiennea20/adr-misc/contract`) : les déclarer dans
  `typedocPlugin(section, subpaths)` ; chaque point d'entrée porte un commentaire de fichier
  `@packageDocumentation` + `@module <nom>` (tag déclaré dans `@etiennea20/config/tsdoc.json`),
  qui donne l'URL de sa référence (`/misc/api/contract/…`).
- Libellés de la référence API en français (`lang: "fr"` + `locales` dans
  `docusaurus.config.ts` pour les tags non traduits par typedoc).
- **Skills Claude Code** : `build:skills` (lancé par `dev` et `build`) génère les skills de tous
  les packages publiés dans `static/skills/<skill>/` (ignoré par Git et Prettier), servis sous
  `/skills/` (nginx : `text/markdown`, `no-cache`). Pages : `docs/react/skills-claude-code.mdx`
  (adr-react et adr-ui-design), `docs/nest/skill-claude-code.mdx`, `docs/misc/skill-claude-code.mdx`,
  `docs/shape/skill-claude-code.mdx`,
  avec le composant `SkillDownload` (`src/components/skill-download`, liens et commandes curl /
  PowerShell construites sur l'origine réelle du site). Un nouveau skill additionnel s'ajoute à
  la page de sa section.
- `onBrokenLinks: "throw"` : un lien cassé fait échouer le build.
- **Thème** : suit le skill `adr-ui-design` (`packages/adr-react/skills-src/adr-ui-design.md`),
  qui ne définit aucune couleur. Celles du site sont dans `src/css/custom.css`, à modifier avec
  `packages/adr-react/src/theme/adr-tokens/` (thème des démos). Tokens et surcharges globales dans
  `src/css/custom.css` (préfixe `--adr-` pour les tokens, `--ifm-` pour Infima, dérivé des
  tokens) ; styles de composant en module CSS (`*.module.css`), sans couleur en dur.
  - Palette par section : `src/theme/Root` pose `<html data-adr-section="home|react|nest|misc|shape">`
    via `<Head>` (présent dans le HTML généré, pas de flash) ; `custom.css` remappe
    `--adr-accent*` (corail, bleu, rouge, vert, violet).
  - Mode clair / sombre à deux états, clair par défaut, système ignoré
    (`respectPrefersColorScheme: false`). Fond des blocs de code : `CODE_BACKGROUND` dans
    `docusaurus.config.ts` (Prism l'applique en style inline).
  - Épuré : ni dégradé, ni ombre décorative. Mouvements du skill seulement (fondu d'icônes,
    pulsation d'une réussite), neutralisés par le bloc `prefers-reduced-motion: reduce`.
  - Rayon d'un bloc qui contient un bouton près de son bord : rayon du bouton + padding.
  - Classes hachées du thème (`colorModeToggle_xxxx`) ciblées par `[class*=…]` : à revérifier
    après une montée de version de Docusaurus (bascule visible sur mobile).
- Seuls les modules de thème typés par `@docusaurus/module-type-aliases` sont importables
  (`@theme/Layout`, `@docusaurus/Link`…) : `@theme/CodeBlock` et les autres composants de
  `theme-classic` ne sont pas des dépendances directes.

## Pièges connus

- Les packages du monorepo sont liés par symlink : hors de `node_modules`, leur `dist/` passait
  par Babel (preset-env en mode `loose` : `[...set]` y devient `[].concat(set)`). Le plugin
  `workspaceDistPlugin` de `docusaurus.config.ts` les exclut de la règle JS, comme une
  dépendance installée. Après toute modification de la configuration webpack :
  `pnpm --filter @etiennea20/docs clear` (cache persistant).
- Pas de `"type": "module"` dans `package.json` : Docusaurus 3 échoue alors au build
  (`require.resolveWeak is not a function`). D'où `eslint.config.mjs`.
- `docusaurus.config.ts` est linté via le projet par défaut de typescript-eslint : ne pas
  l'ajouter à `include` dans tsconfig.json.
- Les dossiers de `src/theme/` portent le nom PascalCase du composant surchargé (swizzling).

## Docker

- `Dockerfile` multi-stage, **contexte = racine du dépôt** :
  `docker build -f apps/docs/Dockerfile -t adr-docs .`
- Étapes : `turbo prune --docker` → `pnpm install --frozen-lockfile` (en cache) → build →
  nginx non-root (`nginx-unprivileged`, port 8080), healthcheck sur `/healthz`.
- `tsconfig.base.json` est copié à part : `turbo prune` ne copie que les workspaces.
- L'image est construite et poussée sur GHCR par `.github/workflows/docs-image.yml`.
- `compose.yaml` exécute l'image publiée (`IMAGE_TAG` = SHA du commit, `latest` par défaut ;
  `DOCS_PORT`, 8080 par défaut). Mise à jour : `docker compose -f apps/docs/compose.yaml pull`
  puis `up -d --wait` (attend le healthcheck). Le déploiement automatique n'est pas encore
  défini.
