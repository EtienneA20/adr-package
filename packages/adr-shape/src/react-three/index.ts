/**
 * Sous-chemin `@etiennea20/adr-shape/react-three` (exige `three`, `@react-three/fiber` et
 * `@react-three/drei`, `"use client"`) : visionneuse 3D `ShapeViewer` (vues prédéfinies,
 * capture en image) et hook `useDocumentMesh`.
 *
 * @packageDocumentation
 * @module react-three
 */

export * from "./shape-viewer";
export * from "./use-document-mesh";
export * from "../view-options";
export type { IShapeViewerCaptureOptions } from "./viewer-capture";
