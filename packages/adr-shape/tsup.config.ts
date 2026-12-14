import { defineConfig, type Options } from "tsup";

/** Sous-chemins purs : appelables depuis un composant serveur, un Web Worker ou Node. */
const PURE_ENTRIES = {
  "schema/index": "src/schema/index.ts",
  "mesh/index": "src/mesh/index.ts",
  "texture/index": "src/texture/index.ts",
  "texture-node/index": "src/texture-node/index.ts",
  "three/index": "src/three/index.ts",
};

/** Sous-chemins React : seuls à porter la bannière `"use client"` (Next.js App Router). */
const CLIENT_ENTRIES = {
  "react/index": "src/react/index.ts",
  "react-konva/index": "src/react-konva/index.ts",
  "react-three/index": "src/react-three/index.ts",
  "mui/index": "src/mui/index.ts",
};

/**
 * Les peerDependencies (et leurs sous-chemins : `three/addons/…`, `@mui/material/styles`…) ne
 * sont jamais embarquées.
 */
const EXTERNAL: NonNullable<Options["external"]> = [
  /^react(-dom)?(\/|$)/,
  "zod",
  "sharp",
  /^three(\/|$)/,
  "konva",
  /^react-konva(\/|$)/,
  /^@react-three\//,
  /^@mui\//,
  /^@emotion\//,
  /^@etiennea20\/adr-react/,
];

/**
 * Catégories réexportées par le point d'entrée principal (`src/index.ts`). Une catégorie
 * oubliée ici serait recopiée dans les sous-chemins : `scripts/check-dist.mjs` le détecte.
 */
const MAIN_CATEGORIES = new Set([
  "errors",
  "units",
  "vector",
  "transform",
  "bezier",
  "path",
  "create",
  "measure",
  "validate",
  "edit",
  "fit",
  "offset",
  "document",
  "serialize",
  "command",
  "history",
  "snap",
  "dimension",
  "reference",
  "selection",
  "io-svg",
]);

/**
 * Les sous-chemins importent le cœur par le nom du package au lieu de l'embarquer (D-030) : sans
 * cela, chaque sous-chemin (et chaque format, le CJS n'ayant pas de morceaux partagés) aurait sa
 * propre copie du cœur, donc sa propre classe `ShapeError` (`instanceof` faux d'un exemplaire à
 * l'autre) et un poids payé deux fois. Un élément importe une autre catégorie par
 * `../../<catégorie>` (règle ESLint des imports) ; les catégories privées (`assert`, `id`…)
 * restent embarquées et leurs imports du cœur passent eux aussi par le package.
 */
const MAIN_AS_PACKAGE: NonNullable<Options["esbuildPlugins"]>[number] = {
  name: "main-entry-as-package",
  setup(build) {
    build.onResolve({ filter: /^\.\.\/\.\.\/[\w-]+$/ }, ({ path }) =>
      MAIN_CATEGORIES.has(path.slice("../../".length))
        ? { path: "@etiennea20/adr-shape", external: true }
        : undefined,
    );
  },
};

/**
 * Options communes. `dist/` est vidé par le script `clean` avant le build (et non par
 * `clean: true`) : les configurations s'exécutent en parallèle et l'une effacerait la sortie
 * des autres.
 */
const COMMON = {
  format: ["esm", "cjs"],
  target: "es2022",
  dts: true,
  clean: false,
  sourcemap: true,
  external: EXTERNAL,
} satisfies Options;

export default defineConfig([
  { ...COMMON, entry: { index: "src/index.ts" } },
  { ...COMMON, entry: PURE_ENTRIES, esbuildPlugins: [MAIN_AS_PACKAGE] },
  {
    ...COMMON,
    entry: CLIENT_ENTRIES,
    esbuildPlugins: [MAIN_AS_PACKAGE],
    banner: { js: '"use client";' },
  },
]);
