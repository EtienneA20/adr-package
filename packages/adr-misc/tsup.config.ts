import { defineConfig } from "tsup";

// Aucune API spécifique à un environnement : la même sortie sert au navigateur et à Node.
export default defineConfig((options) => ({
  entry: {
    index: "src/index.ts",
    "contract/index": "src/contract/index.ts",
    "permissions/index": "src/permissions/index.ts",
    "criteria/index": "src/criteria/index.ts",
    "server/index": "src/server/index.ts",
    "drizzle/index": "src/drizzle/index.ts",
  },
  format: ["esm", "cjs"],
  platform: "neutral",
  target: "es2022",
  dts: true,
  // En watch, `dist/` n'est pas vidé : les projets qui en dépendent (adr-react, la doc),
  // lancés en parallèle, continuent de résoudre les points d'entrée pendant la recompilation.
  clean: !options.watch,
  sourcemap: true,
  // Code partagé entre sous-chemins dans des chunks communs, en CJS aussi : sans cela, chaque
  // point d'entrée CJS embarque sa copie de `ApiRequestError` et `instanceof` échoue entre
  // `/server` et `/contract`.
  splitting: true,
  external: ["dayjs", "zod", /^drizzle-orm/],
}));
