/**
 * Sous-chemin `@etiennea20/adr-shape/texture` : algorithmes purs sur des tampons de pixels
 * RGBA (`IPixelBuffer`) pour préparer des textures de matériaux : recadrage, redimensionnement,
 * raccord sans couture, égalisation de l'éclairage, réglages de couleur, cartes de normales et
 * de rugosité, variantes de résolution et miniatures. Utilisable dans le navigateur (avec
 * `ImageData`), un Web Worker ou Node (avec `/texture-node`).
 *
 * @packageDocumentation
 * @module texture
 */

export * from "./adjust-color";
export * from "./create-pixel-buffer";
export * from "./create-thumbnail";
export * from "./create-variants";
export * from "./crop-pixels";
export * from "./equalize-lighting";
export * from "./make-seamless";
export * from "./normal-map-from-image";
export type * from "./pixel-buffer";
export type * from "./pixel-rect";
export * from "./resize-pixels";
export * from "./roughness-map-from-image";
