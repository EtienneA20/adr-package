// Budgets de taille (minifié + gzip), vérifiés par `size-limit` à la fin de `pnpm build`.
// Budgets par usage (D-022, relevés en D-029, D-069, D-077 et D-078) : l'application ne paie que ce qu'elle importe
// (`sideEffects: false`), donc le cœur et chaque format de fichier du point d'entrée principal
// ont leur propre budget ; le point d'entrée entier garde une limite large. Les
// peerDependencies des sous-chemins sont ignorées, ainsi que le cœur qu'ils importent par le nom
// du package (D-030) : chaque sous-chemin mesure son propre code. Lu après tsup : `dist/` existe.
import { fileURLToPath } from "node:url";

import * as main from "./dist/index.js";

const MAIN = fileURLToPath(new URL("dist/index.js", import.meta.url));

/** Exports d'exécution de chaque format de fichier du point d'entrée principal. */
const FORMATS = {
  SVG: ["exportSvg", "importSvg", "ESvgImportWarningCode"],
  DXF: ["exportDxf", "importDxf", "EDxfImportWarningCode", "EDxfVersion"],
  PRINT: ["exportPrintTemplate", "layoutPrintTemplate", "EPaperOrientation", "EPaperSize"],
};

const formatNames = new Set(Object.values(FORMATS).flat());
const missing = [...formatNames].filter((name) => !(name in main));
if (missing.length > 0) {
  throw new Error(`Exports absents de dist/index.js : ${missing.join(", ")}.`);
}
const coreNames = Object.keys(main).filter((name) => !formatNames.has(name));

/** Mesure les seuls exports `names` du point d'entrée principal. */
const only = (names) => ({ [MAIN]: `{ ${names.join(", ")} }` });

export default [
  {
    name: "cœur sans les formats de fichier (spécification § 11)",
    import: only(coreNames),
    limit: "38 kB",
  },
  { name: "format SVG (import et export)", import: only(FORMATS.SVG), limit: "26 kB" },
  { name: "format DXF (import et export)", import: only(FORMATS.DXF), limit: "25 kB" },
  { name: "gabarit imprimable", import: only(FORMATS.PRINT), limit: "24 kB" },
  { name: "point d'entrée principal entier", path: "dist/index.js", limit: "60 kB" },
  { name: "/schema", path: "dist/schema/index.js", limit: "10 kB", ignore: ["zod"] },
  { name: "/mesh", path: "dist/mesh/index.js", limit: "30 kB" },
  { name: "/texture", path: "dist/texture/index.js", limit: "10 kB" },
  { name: "/three", path: "dist/three/index.js", limit: "10 kB", ignore: ["three"] },
  {
    name: "/react",
    path: "dist/react/index.js",
    limit: "15 kB",
    ignore: ["react", "react-dom", "@etiennea20/adr-misc"],
  },
  {
    name: "/react-konva",
    path: "dist/react-konva/index.js",
    limit: "25 kB",
    ignore: ["react", "react-dom", "konva", "react-konva"],
  },
  {
    name: "/react-three",
    path: "dist/react-three/index.js",
    limit: "15 kB",
    ignore: ["react", "react-dom", "three", "@react-three/fiber", "@react-three/drei"],
  },
  {
    name: "/mui",
    path: "dist/mui/index.js",
    limit: "32 kB",
    ignore: [
      "react",
      "react-dom",
      "konva",
      "react-konva",
      "@mui/material",
      "@emotion/react",
      "@emotion/styled",
      "@etiennea20/adr-react",
      "@etiennea20/adr-misc",
    ],
  },
].map((check) => ({
  ...check,
  ...(check.path && check.path !== "dist/index.js"
    ? { ignore: ["@etiennea20/adr-shape", ...(check.ignore ?? [])] }
    : {}),
  gzip: true,
}));
