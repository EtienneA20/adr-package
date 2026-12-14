import type { IShapeDocument } from "../../document";
import type { ISvgImportWarning } from "../svg-import-warning";

/**
 * Résultat de `importSvg`.
 *
 * @example
 * ```ts
 * const { document, warnings }: ISvgImportResult = importSvg(text);
 * ```
 * @since 0.1.0
 */
export interface ISvgImportResult {
  /** Document lu : une pièce par contour, en millimètres. */
  readonly document: IShapeDocument;
  /** Ce qui a été ignoré ou approché, sans doublon par élément. */
  readonly warnings: readonly ISvgImportWarning[];
}
