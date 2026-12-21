/**
 * Sous-chemin `@etiennea20/adr-shape/react` (exige `react` ≥ 18, `"use client"`) : éditeur
 * headless. Store externe lu par sélecteurs, fournisseur, hooks (document, historique,
 * sélection, vue, aimantation, outil, cotes, calques), raccourcis clavier, contrôleur pointeur
 * des outils et locales des textes annoncés. Le rendu est laissé à `/react-konva` ou à
 * l'application.
 *
 * @packageDocumentation
 * @module react
 */

export * from "./draft-storage";
export * from "./draw-settings";
export * from "./editor-locale";
export * from "./editor-preview";
export * from "./editor-tool";
export * from "./fit-viewport";
export * from "./pointer-controller";
export type * from "./pointer-input";
export type * from "./ruler-guide";
export * from "./shape-editor-provider";
export type * from "./shape-editor-state";
export * from "./shape-editor-store";
export * from "./shortcut-action";
export * from "./shortcut-bindings";
export * from "./snap-settings";
export * from "./use-configurator";
export * from "./use-dimensions";
export * from "./use-history";
export * from "./use-material-catalog";
export * from "./use-pointer-controller";
export * from "./use-reference-images";
export * from "./use-selection";
export * from "./use-shape-document";
export * from "./use-shape-editor";
export * from "./use-shape-editor-store";
export * from "./use-shortcuts";
export * from "./use-snapping";
export * from "./use-symmetry";
export * from "./use-tool";
export * from "./use-viewport";
export type * from "./viewport";
export * from "./viewport-transform";
export * from "./zoom-viewport-at";
