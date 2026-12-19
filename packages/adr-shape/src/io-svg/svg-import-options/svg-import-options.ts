import type { IIdOptions } from "../../create";

/**
 * Options de `importSvg`.
 *
 * @example
 * ```ts
 * const options: ISvgImportOptions = { dpi: 72, maxBytes: 1_000_000 };
 * ```
 * @since 0.1.0
 */
export interface ISvgImportOptions extends IIdOptions {
  /** Écart maximal de l'approximation des arcs (mm, défaut : `DEFAULT_ARC_TOLERANCE`). */
  readonly tolerance?: number;
  /** Points par pouce des pixels, quand le fichier n'a pas d'unité physique (défaut : 96). */
  readonly dpi?: number;
  /** Taille maximale du texte, en octets UTF-8 (défaut : 5 Mo). */
  readonly maxBytes?: number;
  /** Nombre maximal d'éléments, et de tracés fermés tous éléments confondus (défaut : 10 000). */
  readonly maxElements?: number;
}
