import { defineConfig } from "tsup";

export default defineConfig((options) => ({
  // Un point d'entrée par sous-chemin `exports` (voir CLAUDE.md, « Build et points d'entrée »).
  entry: {
    index: "src/index.ts",
    "mui/index": "src/mui/index.ts",
    "form/index": "src/form/index.ts",
    "form-date/index": "src/form-date/index.ts",
    "fetch/index": "src/fetch/index.ts",
    "routing/index": "src/routing/index.ts",
    "permissions/index": "src/permissions/index.ts",
    "list/index": "src/list/index.ts",
    "next/index": "src/next/index.ts",
    "keyboard/index": "src/keyboard/index.ts",
    "http-snackbar/index": "src/http-snackbar/index.ts",
  },
  format: ["esm", "cjs"],
  target: "es2022",
  dts: true,
  // En watch, `dist/` n'est pas vidé : la doc, lancée en parallèle, continue de résoudre les
  // points d'entrée pendant la première recompilation.
  clean: !options.watch,
  sourcemap: true,
  // Les peerDependencies (et leurs sous-chemins : `@mui/material/styles`…) ne sont jamais
  // embarquées.
  external: [
    "react",
    "react-dom",
    /^@emotion\//,
    /^@mui\//,
    /^@etiennea20\/adr-misc/,
    "react-hook-form",
    /^dayjs/,
    "zod",
    "axios",
    "@tanstack/react-query",
    "@tanstack/react-router",
    /^next(\/|$)/,
  ],
  banner: { js: '"use client";' },
}));
