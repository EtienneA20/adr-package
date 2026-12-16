import type { IIdOptions } from "../../create";
import type { ELengthUnit } from "../../units";

/**
 * Options de `importDxf`.
 *
 * @example
 * ```ts
 * const options: IDxfImportOptions = { unit: ELengthUnit.INCH, joinTolerance: 0.05 };
 * ```
 * @since 0.1.0
 */
export interface IDxfImportOptions extends IIdOptions {
  /** Écart maximal de l'approximation des arcs, ellipses et splines (mm, défaut `DEFAULT_ARC_TOLERANCE`). */
  readonly tolerance?: number;
  /** Distance sous laquelle deux extrémités sont soudées en chaînant les entités (mm, défaut 0,01). */
  readonly joinTolerance?: number;
  /** Unité des coordonnées si le fichier n'en déclare pas (`$INSUNITS` absent ou nul ; défaut mm). */
  readonly unit?: ELengthUnit;
  /** Taille maximale du texte (octets, défaut 5 Mo). */
  readonly maxBytes?: number;
  /** Nombre maximal d'entités (défaut 10 000). */
  readonly maxEntities?: number;
}
