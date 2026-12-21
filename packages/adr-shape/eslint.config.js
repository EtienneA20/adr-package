import { defineAdrConfig } from "@etiennea20/config/eslint";

/** Catégories du sous-chemin `/mui` : son point d'entrée et ses catégories `mui-*`. */
const MUI = "src/mui*/**";
/** Catégories des sous-chemins React (jsdom, `"use client"`). */
const REACT = [
  "src/react/**",
  "src/react-konva/**",
  "src/react-three/**",
  "src/canvas-activation/**",
  MUI,
];
/** Catégories qui utilisent three.js : conversion (`/three`) et visionneuse (`/react-three`). */
const THREE = ["src/three/**", "src/react-three/**"];

/**
 * Catégories pures (cœur, `/schema`, `/mesh`, `/texture`) : utilisables dans un Web Worker et
 * sous Node, donc sans accès au DOM, à `window` ni au réseau (CLAUDE.md, « Géométrie »).
 * `src/texture-node/` est exclu : il lit et écrit des fichiers.
 */
const PURE = [
  "assert",
  "boolean",
  "view-options",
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
  "offset",
  "fit",
  "least-squares",
  "polygon",
  "id",
  "snap",
  "selection",
  "dimension",
  "reference",
  "symmetry",
  "configurator",
  "volume",
  "document",
  "serialize",
  "command",
  "history",
  "io-svg",
  "xml",
  "svg-path-data",
  "io-dxf",
  "io-shared",
  "io-print",
  "material",
  "schema",
  "mesh",
  "mesh-data",
  "mesh-triangulate",
  "mesh-field",
  "mesh-build",
  "mesh-export",
  "mesh-worker",
  "texture",
];

const BROWSER_GLOBALS = [
  "window",
  "document",
  "navigator",
  "location",
  "localStorage",
  "sessionStorage",
  "fetch",
  "XMLHttpRequest",
  "WebSocket",
  "requestAnimationFrame",
].map((name) => ({
  name,
  message: `${name} est interdit dans une catégorie pure (cœur, /schema, /mesh, /texture).`,
}));

export default [
  ...defineAdrConfig({
    tsconfigRootDir: import.meta.dirname,
    preset: "react",
    // Chaque peerDependency optionnelle reste dans les catégories de son sous-chemin `exports`.
    // `react` est lui aussi optionnel : le point d'entrée principal ne l'importe jamais.
    optionalPeers: [
      { name: "react", allowedIn: REACT },
      { name: "react-dom", allowedIn: REACT },
      { name: "zod", allowedIn: "src/schema/**" },
      { name: "sharp", allowedIn: "src/texture-node/**" },
      { name: "three", allowedIn: THREE },
      { name: "konva", allowedIn: "src/react-konva/**" },
      { name: "react-konva", allowedIn: "src/react-konva/**" },
      { name: "@react-three/fiber", allowedIn: "src/react-three/**" },
      { name: "@react-three/drei", allowedIn: "src/react-three/**" },
      { name: "@mui/material", allowedIn: MUI },
      { name: "@mui/material/styles", allowedIn: MUI },
      { name: "@etiennea20/adr-react", allowedIn: MUI },
      { name: "@etiennea20/adr-react/mui", allowedIn: MUI },
      { name: "@etiennea20/adr-react/form", allowedIn: MUI },
      { name: "@etiennea20/adr-misc", allowedIn: ["src/react/**", MUI] },
    ],
  }),
  {
    files: PURE.map((category) => `src/${category}/**/*.{ts,tsx}`),
    ignores: ["**/*.test.{ts,tsx}", "**/*.bench.ts"],
    rules: { "no-restricted-globals": ["error", ...BROWSER_GLOBALS] },
  },
];
