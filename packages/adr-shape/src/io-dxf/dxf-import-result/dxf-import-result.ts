import type { IShapeDocument } from "../../document";
import type { IDxfImportWarning } from "../dxf-import-warning";

/**
 * Résultat de `importDxf` : le document lu et les avertissements (éléments ignorés,
 * approximations).
 *
 * @example
 * ```ts
 * const { document, warnings }: IDxfImportResult = importDxf(text);
 * ```
 * @since 0.1.0
 */
export interface IDxfImportResult {
  /** Document : une pièce par contour extérieur, avec ses trous. */
  readonly document: IShapeDocument;
  /** Avertissements, chacun une seule fois par code et par entité. */
  readonly warnings: readonly IDxfImportWarning[];
}
