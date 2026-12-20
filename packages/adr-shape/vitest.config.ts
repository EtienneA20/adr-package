import { baseTestConfig } from "@etiennea20/config/vitest";
import { defineConfig, mergeConfig } from "vitest/config";

/** Catégories géométriques et de schéma : couverture exigée à 100 % (CLAUDE.md, « Tests »). */
const STRICT_COVERAGE = [
  "src/errors/**",
  "src/boolean/**",
  "src/view-options/**",
  "src/units/**",
  "src/vector/**",
  "src/transform/**",
  "src/bezier/**",
  "src/path/**",
  "src/create/**",
  "src/measure/**",
  "src/validate/**",
  "src/edit/**",
  "src/offset/**",
  "src/fit/**",
  "src/assert/**",
  "src/least-squares/**",
  "src/polygon/**",
  "src/id/**",
  "src/document/**",
  "src/serialize/**",
  "src/command/**",
  "src/history/**",
  "src/io-svg/**",
  "src/xml/**",
  "src/svg-path-data/**",
  "src/schema/**",
  "src/snap/**",
  "src/selection/**",
  "src/dimension/**",
  "src/reference/**",
  "src/symmetry/**",
  "src/configurator/**",
  "src/volume/**",
  "src/material/**",
  "src/io-dxf/**",
  "src/io-print/**",
  "src/io-shared/**",
  "src/texture/**",
  "src/texture-node/**",
  "src/mesh/**",
  "src/mesh-*/**",
];

const FULL = { lines: 100, functions: 100, branches: 100, statements: 100 };

/** Sous-chemins React : testés sous jsdom, avec un contexte 2D simulé pour Konva. */
const DOM_TESTS = ["src/{react,react-konva,react-three,canvas-activation,mui,mui-*}/**"];
/**
 * Catégories hors React, exclues du projet jsdom : les `include` d'un projet s'ajoutent à ceux
 * de la racine au lieu de les remplacer.
 */
const NODE_TESTS = ["src/!(react|react-konva|react-three|canvas-activation|mui|mui-*)/**"];

export default mergeConfig(
  baseTestConfig,
  defineConfig({
    test: {
      // Deux projets par motif : les catégories pures sous Node, les sous-chemins React sous
      // jsdom. La couverture et ses seuils restent communs.
      projects: [
        {
          extends: true,
          test: { name: "node", environment: "node", exclude: DOM_TESTS },
        },
        {
          extends: true,
          test: {
            name: "dom",
            environment: "jsdom",
            exclude: NODE_TESTS,
            setupFiles: ["./vitest.setup.ts"],
            // Les benchmarks (géométrie pure) tournent une seule fois, dans le projet Node.
            benchmark: { exclude: ["**/*.bench.ts"] },
          },
        },
      ],
      coverage: {
        // Générateurs de tests et benchmarks (exécutés par `pnpm bench`), jamais publiés.
        exclude: [
          "src/test-utils/**",
          "src/mui-test-utils/**",
          "src/react-three/fiber-mock/**",
          "src/**/*.bench.ts",
        ],
        thresholds: Object.fromEntries(STRICT_COVERAGE.map((glob) => [glob, FULL])),
      },
      // Benchmarks (`pnpm bench`) : ils importent le package par son nom, donc dist/ (voir
      // tsconfig.json) ; chaque fichier vérifie le budget de docs/specification.md (§ 11).
      benchmark: { include: ["src/**/*.bench.ts"] },
      // dist/ est chargé par Node, hors du module runner : un sous-chemin (/mesh) appelle le
      // cœur sans passer par les accesseurs d'export de Vitest, qui fausseraient la mesure.
      server: { deps: { external: [/\/adr-shape\/dist\//] } },
    },
  }),
);
