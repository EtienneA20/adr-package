import type { EDxfImportWarningCode } from "../dxf-import-warning-code";

/**
 * Avertissement de l'import DXF : un code stable (à traduire), un message en français et
 * l'entité concernée.
 *
 * @example
 * ```ts
 * for (const { message, entity } of warnings) console.warn(message, entity);
 * ```
 * @since 0.1.0
 */
export interface IDxfImportWarning {
  /** Code stable. */
  readonly code: EDxfImportWarningCode;
  /** Message en français. */
  readonly message: string;
  /** Type de l'entité concernée (et son handle s'il existe : `SPLINE #2A`). */
  readonly entity?: string;
}
