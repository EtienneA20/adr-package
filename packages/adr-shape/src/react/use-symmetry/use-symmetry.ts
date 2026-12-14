import type { ISymmetryAxis } from "../../symmetry";
import { useShapeEditor } from "../use-shape-editor";
import { useShapeEditorStore } from "../use-shape-editor-store";

/**
 * Résultat de {@link useSymmetry}.
 *
 * @example
 * ```tsx
 * const { symmetry, setSymmetry }: IUseSymmetryResult = useSymmetry();
 * ```
 * @since 0.1.0
 */
export interface IUseSymmetryResult {
  /** Axe actif, ou `undefined` si l'édition n'est pas symétrique. */
  readonly symmetry: ISymmetryAxis | undefined;
  /** Active un axe, ou coupe l'édition symétrique avec `undefined`. */
  readonly setSymmetry: (symmetry: ISymmetryAxis | undefined) => void;
}

/**
 * Édition symétrique : tant qu'un axe est actif, chaque déplacement d'ancre, poignée,
 * changement de type ou suppression d'ancre de la pièce est reporté sur l'ancre partenaire
 * (`symmetricCommand`), dans la même entrée d'historique. Pour dessiner une pièce symétrique
 * (corps d'instrument, gabarit) en n'éditant qu'une moitié.
 *
 * @returns L'axe actif et son changement.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.
 * @example
 * ```tsx
 * const { symmetry, setSymmetry } = useSymmetry();
 * const axis = { point: vec2(0, 0), direction: vec2(0, 1) };
 * <button type="button" aria-pressed={symmetry !== undefined} onClick={() => setSymmetry(symmetry ? undefined : { partId, axis })}>
 *   Symétrie
 * </button>;
 * ```
 * @since 0.1.0
 */
export function useSymmetry(): IUseSymmetryResult {
  const store = useShapeEditorStore();
  const symmetry = useShapeEditor((state) => state.symmetry);
  return { symmetry, setSymmetry: store.setSymmetry };
}
