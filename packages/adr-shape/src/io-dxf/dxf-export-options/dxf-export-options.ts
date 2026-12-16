import type { IPart } from "../../document";
import type { EDxfVersion } from "../dxf-version";

/**
 * Options de `exportDxf`.
 *
 * @example
 * ```ts
 * const options: IDxfExportOptions = { version: EDxfVersion.R2000, partIds: [plate.id] };
 * ```
 * @since 0.1.0
 */
export interface IDxfExportOptions {
  /** Pièces exportées (défaut : toutes). */
  readonly partIds?: readonly string[];
  /** Version du format (défaut R12). */
  readonly version?: EDxfVersion;
  /** Décimales des coordonnées (entier de 0 à 15, défaut 6). */
  readonly decimals?: number;
  /** Écart maximal de l'aplatissement des courbes de Bézier en R12 (mm, défaut 0,01). */
  readonly tolerance?: number;
  /** Nom du calque d'une pièce (défaut : son nom, nettoyé des caractères interdits). */
  readonly layerName?: (part: IPart) => string;
}
