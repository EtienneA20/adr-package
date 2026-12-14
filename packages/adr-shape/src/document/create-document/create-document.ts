import { EShapeErrorCode, ShapeError } from "../../errors";
import { ELengthUnit } from "../../units";
import { DEFAULT_GRID, type IGridSettings } from "../grid-settings";
import type { IPart } from "../part";
import { assertPlacements } from "../placement-issues";
import { SCHEMA_VERSION, type IShapeDocument } from "../shape-document";

/**
 * Options de `createDocument`.
 *
 * @example
 * ```ts
 * const options: ICreateDocumentOptions = { parts: [blade, handle], displayUnit: ELengthUnit.INCH };
 * ```
 * @since 0.1.0
 */
export interface ICreateDocumentOptions {
  /** Pièces, dans l'ordre de dessin (défaut : aucune). */
  readonly parts?: readonly IPart[];
  /** Unité d'affichage préférée (défaut : millimètre). */
  readonly displayUnit?: ELengthUnit;
  /** Grille (défaut `DEFAULT_GRID`). */
  readonly grid?: IGridSettings;
  /** Métadonnées (défaut : aucune). */
  readonly metadata?: Readonly<Record<string, unknown>>;
}

/**
 * Crée un document et vérifie sa cohérence : identifiants de pièces uniques, placements
 * ancrés sur des pièces et des points nommés existants, sans cycle (décision D-018). La
 * géométrie n'est pas validée ici (voir `validateDocument`).
 *
 * @param options - Pièces, unité d'affichage, grille et métadonnées.
 * @returns Le document.
 * @throws {@link ShapeError} `DUPLICATE_ID` si deux pièces ont le même identifiant ;
 * `INVALID_PLACEMENT` si une pièce est ancrée sur une pièce absente ou dans un cycle ;
 * `NAMED_POINT_NOT_FOUND` si un ancrage utilise un point nommé absent.
 * @example
 * ```ts
 * const document = createDocument({ parts: [blade, handle] });
 * ```
 * @since 0.1.0
 */
export function createDocument(options: ICreateDocumentOptions = {}): IShapeDocument {
  const parts = options.parts ?? [];
  const seen = new Set<string>();
  for (const { id } of parts) {
    if (seen.has(id)) {
      throw new ShapeError(
        EShapeErrorCode.DUPLICATE_ID,
        `L'identifiant de pièce « ${id} » est utilisé plusieurs fois.`,
        { partId: id },
      );
    }
    seen.add(id);
  }
  assertPlacements(parts);
  return {
    schemaVersion: SCHEMA_VERSION,
    displayUnit: options.displayUnit ?? ELengthUnit.MILLIMETER,
    parts,
    grid: options.grid ?? DEFAULT_GRID,
    metadata: options.metadata ?? {},
  };
}
