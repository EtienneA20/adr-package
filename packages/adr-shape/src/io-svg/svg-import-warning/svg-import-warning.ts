import type { ESvgImportWarningCode } from "../svg-import-warning-code";

/**
 * Avertissement de `importSvg` : une partie du fichier ignorée ou approchée.
 *
 * @example
 * ```ts
 * const warning: ISvgImportWarning = {
 *   code: ESvgImportWarningCode.UNSUPPORTED_ELEMENT,
 *   message: "Élément « text » ignoré.",
 *   element: "text#legende",
 * };
 * ```
 * @since 0.1.0
 */
export interface ISvgImportWarning {
  /** Code stable. */
  readonly code: ESvgImportWarningCode;
  /** Message en français. */
  readonly message: string;
  /** Élément concerné : nom, suivi de `#id` s'il en a un. */
  readonly element?: string;
}
