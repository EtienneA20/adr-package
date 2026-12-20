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
  /^@etiennea20\/adr-misc/,
];

/**
 * Catégories réexportées par le point d'entrée principal (`src/index.ts`). Une catégorie
 * oubliée ici serait recopiée dans les sous-chemins : `scripts/check-dist.mjs` le détecte.
 */
const MAIN_CATEGORIES = new Set([
  "boolean",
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
  "symmetry",
  "configurator",
  "volume",
  "material",
  "io-svg",
  "io-dxf",
  "io-print",
]);

/**
 * Spécificateur public de chaque catégorie qui a son propre point d'entrée : le cœur, et chaque
 * sous-chemin (`src/react` → `@etiennea20/adr-shape/react`).
 */
const ENTRY_SPECIFIERS = new Map<string, string>([
  ...[...MAIN_CATEGORIES].map((category) => [category, "@etiennea20/adr-shape"] as const),
  ...Object.keys({ ...PURE_ENTRIES, ...CLIENT_ENTRIES }).map((entry) => {
    const category = entry.replace(/\/index$/, "");
    return [category, `@etiennea20/adr-shape/${category}`] as const;
  }),
]);

/** Sous-chemins découpés en catégories préfixées (`src/mesh-build/` appartient à `/mesh`). */
const FAMILIES = ["mesh", "mui"];

/**
 * Sous-chemin d'une catégorie préfixée (`mesh-build` → `mesh`), ou `undefined`.
 *
 * @param category - Dossier de `src/`.
 * @returns Le sous-chemin propriétaire.
 */
function familyOf(category: string): string | undefined {
  return FAMILIES.find((family) => category.startsWith(`${family}-`));
}

/**
 * Catégorie (dossier de `src/`) d'un fichier importateur.
 *
 * @param importer - Chemin absolu du fichier.
 * @returns Le dossier, ou une chaîne vide hors de `src/`.
 */
function importerCategory(importer: string): string {
  return /[/\\]src[/\\]([\w-]+)[/\\]/.exec(importer)?.[1] ?? "";
}

/**
 * Un sous-chemin importe le cœur, ou un autre sous-chemin, par le nom du package au lieu de
 * l'embarquer (D-030) : sans cela, chaque sous-chemin (et chaque format, le CJS n'ayant pas de
 * morceaux partagés) aurait sa propre copie du cœur, donc sa propre classe `ShapeError`
 * (`instanceof` faux d'un exemplaire à l'autre), et `/react-konva` son propre contexte React
 * de l'éditeur (sans fournisseur). Un élément importe une autre catégorie par
 * `../../<catégorie>` (règle ESLint des imports) ; les catégories privées (`assert`, `id`…)
 * restent embarquées et leurs propres imports passent eux aussi par le package.
 */
const ENTRIES_AS_PACKAGE: NonNullable<Options["esbuildPlugins"]>[number] = {
  name: "entries-as-package",
  setup(build) {
    build.onResolve({ filter: /^\.\.\/\.\.\/[\w-]+$/ }, ({ path, importer }) => {
      const category = path.slice("../../".length);
      const family = familyOf(category);
      if (family !== undefined) {
        // Une catégorie d'une famille (`mesh-build` de `/mesh`) est embarquée par son propre
        // point d'entrée et importée par son nom ailleurs.
        const from = familyOf(importerCategory(importer)) ?? importerCategory(importer);
        return from === family
          ? undefined
          : { path: `@etiennea20/adr-shape/${family}`, external: true };
      }
      const specifier = ENTRY_SPECIFIERS.get(category);
      return specifier === undefined ? undefined : { path: specifier, external: true };
    });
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
  { ...COMMON, entry: PURE_ENTRIES, esbuildPlugins: [ENTRIES_AS_PACKAGE] },
  {
    ...COMMON,
    entry: CLIENT_ENTRIES,
    esbuildPlugins: [ENTRIES_AS_PACKAGE],
    banner: { js: '"use client";' },
  },
]);
