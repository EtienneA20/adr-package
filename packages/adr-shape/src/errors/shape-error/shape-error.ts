import type { EShapeErrorCode } from "../shape-error-code";

/**
 * Erreur levée par les fonctions d'adr-shape : message en français, `code` stable et détails
 * facultatifs (identifiant d'ancre, valeur reçue…).
 *
 * Les fonctions ne lèvent une erreur que pour un paramètre invalide (tolérance négative, ancre
 * inexistante…). Les défauts géométriques d'un contour ne sont pas des erreurs : ils sont
 * renvoyés par `validateContour`.
 *
 * @example
 * ```ts
 * throw new ShapeError(EShapeErrorCode.ANCHOR_NOT_FOUND, "Ancre « a3 » introuvable.", {
 *   anchorId: "a3",
 * });
 * ```
 * @since 0.1.0
 */
export class ShapeError extends Error {
  /** Code stable, à utiliser pour traduire ou trier l'erreur. */
  readonly code: EShapeErrorCode;
  /** Détails utiles au diagnostic (valeur reçue, identifiant…). */
  readonly details: Readonly<Record<string, unknown>>;

  /**
   * Crée une erreur d'adr-shape.
   *
   * @param code - Code stable de l'erreur.
   * @param message - Message en français.
   * @param details - Détails utiles au diagnostic.
   */
  constructor(code: EShapeErrorCode, message: string, details: Record<string, unknown> = {}) {
    super(message);
    this.name = "ShapeError";
    this.code = code;
    this.details = details;
  }
}
