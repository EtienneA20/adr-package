import { defineAdrConfig } from "@etiennea20/config/eslint";

/** Globales de l'API Fetch, déclarées par `src/server/fetch-api.d.ts` pour le seul `/server`. */
const FETCH_GLOBALS = ["Headers", "Request", "Response", "URL", "URLSearchParams"].map((name) => ({
  name,
  message: "API Fetch réservée au sous-chemin `/server` (src/server/**).",
}));

export default [
  ...defineAdrConfig({
    tsconfigRootDir: import.meta.dirname,
    preset: "library",
    // zod et drizzle-orm sont des peerDependencies optionnelles : réservées aux sous-chemins qui
    // en dépendent.
    optionalPeers: [
      { name: "zod", allowedIn: ["src/contract/**", "src/criteria/**", "src/server/**"] },
      { name: "drizzle-orm", allowedIn: "src/drizzle/**" },
      { name: "drizzle-orm/sqlite-core", allowedIn: "src/drizzle/**" },
      { name: "drizzle-orm/pg-core", allowedIn: "src/drizzle/**" },
      { name: "drizzle-orm/better-sqlite3", allowedIn: "src/drizzle/**" },
    ],
  }),
  {
    files: ["src/**/*.ts"],
    ignores: ["src/server/**"],
    rules: { "no-restricted-globals": ["error", ...FETCH_GLOBALS] },
  },
];
