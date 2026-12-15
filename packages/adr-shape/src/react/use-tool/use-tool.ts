import type { EEditorTool } from "../editor-tool";
import { useShapeEditor } from "../use-shape-editor";
import { useShapeEditorStore } from "../use-shape-editor-store";

/**
 * Résultat de {@link useTool}.
 *
 * @example
 * ```tsx
 * const { tool, setTool }: IUseToolResult = useTool();
 * ```
 * @since 0.1.0
 */
export interface IUseToolResult {
  /** Outil actif. */
  readonly tool: EEditorTool;
  /** Change d'outil (annoncé). */
  readonly setTool: (tool: EEditorTool) => void;
}

/**
 * Outil actif de l'éditeur (barre d'outils).
 *
 * @returns L'outil et son changement.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.
 * @example
 * ```tsx
 * const { tool, setTool } = useTool();
 * <button type="button" aria-pressed={tool === EEditorTool.PAN} onClick={() => setTool(EEditorTool.PAN)}>Main</button>;
 * ```
 * @since 0.1.0
 */
export function useTool(): IUseToolResult {
  const store = useShapeEditorStore();
  const tool = useShapeEditor((state) => state.tool);
  return { tool, setTool: store.setTool };
}
