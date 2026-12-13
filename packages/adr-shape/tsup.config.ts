import { defineConfig, type Options } from "tsup";

/** Sous-chemins purs : appelables depuis un composant serveur, un Web Worker ou Node. */
const PURE_ENTRIES = {
  index: "src/index.ts",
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
 * Options communes. `dist/` est vidé par le script `clean` avant le build (et non par
 * `clean: true`) : les deux configurations s'exécutent en parallèle et l'une effacerait la sortie
 * de l'autre.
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
  { ...COMMON, entry: PURE_ENTRIES },
  { ...COMMON, entry: CLIENT_ENTRIES, banner: { js: '"use client";' } },
]);
