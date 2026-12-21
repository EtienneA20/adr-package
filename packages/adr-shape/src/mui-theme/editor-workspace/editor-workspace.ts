/**
 * Espaces de travail de `ShapeEditor` quand un aperçu 3D lui est donné.
 *
 * @example
 * ```tsx
 * <ShapeEditor document={document} preview={<Preview />} defaultWorkspace={EEditorWorkspace.DRAWING} />;
 * ```
 * @since 0.3.0
 */
export const EEditorWorkspace = {
  /** Dessin seul. */
  DRAWING: "drawing",
  /** Dessin et aperçu côte à côte. */
  SPLIT: "split",
  /** Aperçu 3D seul. */
  PREVIEW: "preview",
} as const;

/** Valeur possible de {@link EEditorWorkspace}. */
export type EEditorWorkspace = (typeof EEditorWorkspace)[keyof typeof EEditorWorkspace];
