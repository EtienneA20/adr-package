/**
 * Point d'entrée principal de `@etiennea20/adr-shape` : cœur géométrique pur (unités, tracés,
 * mesures, validation, édition, document, commandes, import / export, matériaux), sans
 * peerDependency, utilisable sous Node, dans un Web Worker ou un composant serveur.
 *
 * @packageDocumentation
 * @module adr-shape
 */

export * from "./errors";
export * from "./units";
export * from "./vector";
export * from "./transform";
export * from "./bezier";
export * from "./path";
export * from "./create";
export * from "./measure";
export * from "./validate";
export * from "./edit";
export * from "./boolean";
export * from "./fit";
export * from "./offset";
export * from "./volume";
export * from "./material";
export * from "./document";
export * from "./serialize";
export * from "./command";
export * from "./history";
export * from "./snap";
export * from "./dimension";
export * from "./reference";
export * from "./selection";
export * from "./symmetry";
export * from "./configurator";
export * from "./io-svg";
export * from "./io-dxf";
export * from "./io-print";
