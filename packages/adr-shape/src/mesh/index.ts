/**
 * Sous-chemin `@etiennea20/adr-shape/mesh` : maillage du volume des pièces (épaisseur, profils
 * de bord, loft), analyse, coupe, exports STL / GLB et maillage dans un Web Worker, purs
 * (utilisables dans un worker ou sous Node).
 *
 * @packageDocumentation
 * @module mesh
 */

export * from "../mesh-build";
export * from "../mesh-data";
export * from "../mesh-export";
export * from "../mesh-worker";
