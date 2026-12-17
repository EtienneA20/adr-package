/**
 * Sous-chemin `@etiennea20/adr-shape/three` (exige `three`) : conversion des maillages en
 * `BufferGeometry`, matrices de placement, matériaux d'aperçu, objet d'un document entier et
 * libération des ressources. Sans React : utilisable avec three.js seul.
 *
 * @packageDocumentation
 * @module three
 */

export * from "./dispose-object";
export * from "./document-materials";
export * from "./document-object";
export * from "./placement-matrix";
export * from "./preview-materials";
export * from "./texture-cache";
export * from "./to-buffer-geometry";
export * from "./to-three-material";
