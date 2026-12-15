/**
 * Sous-chemin `@etiennea20/adr-shape/react-konva` (exige `konva` et `react-konva`, React ≥ 19.3,
 * `"use client"`) : canevas 2D de l'éditeur `ShapeCanvas`, son thème et ses rendus
 * substituables. À placer sous le `ShapeEditorProvider` de `/react`.
 *
 * @packageDocumentation
 * @module react-konva
 */

export type * from "./canvas-renderers";
export * from "./canvas-theme";
export * from "./shape-canvas";
