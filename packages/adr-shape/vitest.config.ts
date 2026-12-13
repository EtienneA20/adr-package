import { baseTestConfig } from "@etiennea20/config/vitest";
import { defineConfig, mergeConfig } from "vitest/config";

/** Catégories géométriques et de schéma : couverture exigée à 100 % (CLAUDE.md, « Tests »). */
const STRICT_COVERAGE = [
  "src/units/**",
  "src/vector/**",
  "src/path/**",
  "src/measure/**",
  "src/validate/**",
  "src/edit/**",
  "src/schema/**",
  "src/mesh/**",
];

const FULL = { lines: 100, functions: 100, branches: 100, statements: 100 };

export default mergeConfig(
  baseTestConfig,
  defineConfig({
    test: {
      // Les catégories pures tournent sous Node. L'environnement jsdom des sous-chemins React
      // (projets Vitest par motif) arrive avec la phase 3, qui installe jsdom.
      environment: "node",
      coverage: {
        // Générateurs de tests, jamais publiés.
        exclude: ["src/test-utils/**"],
        thresholds: Object.fromEntries(STRICT_COVERAGE.map((glob) => [glob, FULL])),
      },
      // Benchmarks (`pnpm bench`) : ils importent le package par son nom, donc dist/ (voir
      // tsconfig.json) ; chaque fichier vérifie le budget de docs/specification.md (§ 11).
      benchmark: { include: ["src/**/*.bench.ts"] },
    },
  }),
);
