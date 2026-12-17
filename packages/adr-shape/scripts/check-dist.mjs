// @ts-check

/**
 * Vérifie le build (`dist/`) après tsup, avant la publication :
 *
 * - chaque sous-chemin `exports` se charge en ESM (`import()`) et en CJS (`require()`) ;
 * - seuls les sous-chemins React portent la bannière `"use client"` (le cœur doit rester
 *   appelable depuis un composant serveur, un Web Worker ou Node) ;
 * - aucun fichier d'un sous-chemin pur n'importe une peerDependency qui ne lui est pas destinée
 *   (le point d'entrée principal n'en importe aucune) ;
 * - aucun point d'entrée n'embarque de module d'un autre : il l'importe par le nom du package
 *   (D-030), pour qu'une application ne charge qu'un exemplaire du cœur (et de `ShapeError`) et
 *   du contexte React de l'éditeur.
 *
 * Le contrôle porte sur `dist/` (et non sur les sources, déjà couvertes par ESLint) : il détecte
 * aussi ce que tsup embarquerait ou réordonnerait. Lancé par le script `build`.
 */

import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

const PACKAGE_DIR = path.resolve(import.meta.dirname, "..");
const require = createRequire(import.meta.url);

/** Sous-chemins React : bannière `"use client"` obligatoire. */
const CLIENT_SUBPATHS = new Set(["./react", "./react-konva", "./react-three", "./mui"]);

/**
 * PeerDependencies autorisées dans chaque sous-chemin pur (les autres y sont interdites).
 *
 * @type {Record<string, readonly string[]>}
 */
const ALLOWED_PEERS = {
  ".": [],
  "./schema": ["zod"],
  "./mesh": [],
  "./texture": [],
  "./texture-node": ["sharp"],
  "./three": ["three"],
};

const PEERS = [
  "react",
  "react-dom",
  "zod",
  "sharp",
  "three",
  "konva",
  "react-konva",
  "@react-three/fiber",
  "@react-three/drei",
  "@mui/material",
  "@emotion/react",
  "@emotion/styled",
  "@etiennea20/adr-react",
  "@etiennea20/adr-misc",
];

/** @type {{ exports: Record<string, unknown> }} */
const manifest = JSON.parse(readFileSync(path.join(PACKAGE_DIR, "package.json"), "utf8"));

/** Catégories du point d'entrée principal (`export * from "./x"` dans `src/index.ts`). */
const MAIN_CATEGORIES = [
  ...readFileSync(path.join(PACKAGE_DIR, "src/index.ts"), "utf8").matchAll(/from "\.\/([\w-]+)"/g),
].map((match) => match[1] ?? "");

/** Sous-chemins (`schema`, `mesh`…). */
const SUBPATHS = Object.keys(manifest.exports)
  .filter((key) => key.startsWith("./") && key !== "./package.json")
  .map((key) => key.slice(2));

/**
 * Catégories préfixées d'un sous-chemin découpé (`src/mesh-build/` appartient à `/mesh`), par
 * sous-chemin.
 */
const FAMILY_CATEGORIES = Object.fromEntries(
  SUBPATHS.map((subpath) => [
    subpath,
    readdirSync(path.join(PACKAGE_DIR, "src")).filter(
      (dir) => dir.startsWith(`${subpath}-`) && !SUBPATHS.includes(dir),
    ),
  ]),
);

/** Catégories qui appartiennent à un point d'entrée : le cœur et chaque sous-chemin. */
const ENTRY_CATEGORIES = [
  ...MAIN_CATEGORIES,
  ...SUBPATHS,
  ...Object.values(FAMILY_CATEGORIES).flat(),
];

/**
 * Catégories d'un autre point d'entrée recopiées dans un fichier, repérées par les commentaires
 * de chemin qu'esbuild place avant chaque module embarqué (`// src/selection/hit-test/…`).
 *
 * @param {string} subpath - Clé de `exports` du fichier (`.`, `./react`…).
 * @param {string} code - Contenu du fichier.
 * @returns {string[]} Les catégories embarquées.
 */
function embeddedCategories(subpath, code) {
  const name = subpath.slice(2);
  const own = subpath === "." ? MAIN_CATEGORIES : [name, ...(FAMILY_CATEGORIES[name] ?? [])];
  return ENTRY_CATEGORIES.filter(
    (category) => !own.includes(category) && code.includes(`// src/${category}/`),
  );
}

/**
 * Spécificateurs importés par un fichier JavaScript (ESM ou CJS) du build.
 *
 * @param {string} code - Contenu du fichier.
 * @returns {string[]} Les spécificateurs d'`import`, d'`export … from` et de `require`.
 */
function importedSpecifiers(code) {
  const pattern = /(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*)["']([^"']+)["']/g;
  return [...code.matchAll(pattern)].map((match) => match[1] ?? "");
}

/**
 * Nom de package d'un spécificateur (`three/addons/x` → `three`, `@mui/material/styles` →
 * `@mui/material`).
 *
 * @param {string} specifier - Spécificateur importé.
 * @returns {string} Le nom du package.
 */
function packageName(specifier) {
  const parts = specifier.split("/");
  return specifier.startsWith("@") ? parts.slice(0, 2).join("/") : (parts[0] ?? "");
}

/**
 * Contrôle un sous-chemin et renvoie ses problèmes.
 *
 * @param {string} subpath - Clé de `exports` (`.`, `./schema`…).
 * @param {{ import: { default: string }, require: { default: string } }} target - Fichiers du
 *   sous-chemin.
 * @returns {Promise<string[]>} Les problèmes détectés (vide si tout est conforme).
 */
async function checkSubpath(subpath, target) {
  const problems = [];
  const files = [target.import.default, target.require.default];
  const isClient = CLIENT_SUBPATHS.has(subpath);
  for (const file of files) {
    const code = readFileSync(path.join(PACKAGE_DIR, file), "utf8");
    const hasBanner = /^\s*["']use client["'];/.test(code);
    if (isClient !== hasBanner)
      problems.push(`${file} : bannière "use client" ${isClient ? "absente" : "interdite"}`);
    for (const category of embeddedCategories(subpath, code))
      problems.push(`${file} : embarque la catégorie ${category} d'un autre point d'entrée`);
    const allowed = ALLOWED_PEERS[subpath];
    if (allowed === undefined) continue;
    const forbidden = importedSpecifiers(code)
      .map(packageName)
      .filter((name) => PEERS.includes(name) && !allowed.includes(name));
    for (const name of new Set(forbidden)) problems.push(`${file} : importe ${name}`);
  }
  try {
    await import(pathToFileURL(path.join(PACKAGE_DIR, target.import.default)).href);
    require(path.join(PACKAGE_DIR, target.require.default));
  } catch (error) {
    problems.push(`${subpath} : chargement impossible (${String(error)})`);
  }
  return problems;
}

const subpaths = Object.entries(manifest.exports).filter(([key]) => key !== "./package.json");
const problems = (
  await Promise.all(
    subpaths.map(([subpath, target]) =>
      checkSubpath(
        subpath,
        /** @type {{ import: { default: string }, require: { default: string } }} */ (target),
      ),
    ),
  )
).flat();

if (problems.length > 0) {
  console.error(`check-dist : ${problems.length} problème(s)\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log(`check-dist : ${subpaths.length} sous-chemins conformes (ESM, CJS, "use client").`);
