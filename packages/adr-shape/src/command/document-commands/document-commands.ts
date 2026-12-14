import { EShapeErrorCode, ShapeError } from "../../errors";
import type { CommandHandlers } from "../command-handler";
import { EShapeCommandType } from "../command-type";

/**
 * Commandes qui portent sur les réglages du document. L'inverse est la valeur précédente.
 *
 * @internal
 */
export const documentHandlers: Pick<
  CommandHandlers,
  "set-display-unit" | "set-grid" | "set-document-metadata"
> = {
  [EShapeCommandType.SET_DISPLAY_UNIT]: (document, { unit }) => ({
    document: { ...document, displayUnit: unit },
    inverse: { type: EShapeCommandType.SET_DISPLAY_UNIT, unit: document.displayUnit },
  }),
  [EShapeCommandType.SET_GRID]: (document, { grid }) => {
    const valid =
      Number.isFinite(grid.spacing) &&
      grid.spacing > 0 &&
      Number.isInteger(grid.subdivisions) &&
      grid.subdivisions >= 1;
    if (!valid) {
      throw new ShapeError(
        EShapeErrorCode.INVALID_ARGUMENT,
        "La grille doit avoir un pas strictement positif et au moins une subdivision entière.",
        { grid },
      );
    }
    return {
      document: { ...document, grid },
      inverse: { type: EShapeCommandType.SET_GRID, grid: document.grid },
    };
  },
  /**
   * Remplace les métadonnées du document ; l'inverse rétablit les précédentes.
   *
   * @param document - Document.
   * @param command - Commande.
   * @returns Le résultat de la commande.
   */
  [EShapeCommandType.SET_DOCUMENT_METADATA]: (document, { metadata }) => ({
    document: { ...document, metadata },
    inverse: { type: EShapeCommandType.SET_DOCUMENT_METADATA, metadata: document.metadata },
  }),
};
