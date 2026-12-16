import { defineConfig, devices } from "@playwright/test";

/** Port dédié : n'entre pas en conflit avec `pnpm dev` (3000). */
const PORT = 3100;

// Tests de bout en bout de la documentation construite (`pnpm build` d'abord) : rendu réel des
// démos (Konva, WebGL) dans Chromium.
export default defineConfig({
  testDir: "e2e",
  forbidOnly: true,
  // Un seul navigateur à la fois : sans GPU, WebGL est rendu en logiciel (SwiftShader) sur
  // tous les cœurs, et des démos 3D en parallèle faussent les budgets d'images par seconde.
  workers: 1,
  retries: 1,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${String(PORT)}`,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `pnpm exec docusaurus serve --port ${String(PORT)} --no-open`,
    url: `http://localhost:${String(PORT)}`,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
