import type { IFlattenOptions } from "../../bezier";
import type { IValidationIssue } from "../../validate";

/**
 * Problème localisé d'un document : un problème de validation rattaché à sa pièce (et à sa
 * cote, pour `UNKNOWN_DIMENSION_TARGET`).
 *
 * @example
 * ```ts
 * for (const issue of validateDocument(document)) markPart(issue.partId, issue.message);
 * ```
 * @since 0.1.0
 */
export interface IDocumentIssue extends IValidationIssue {
  /** Identifiant de la pièce concernée. */
  readonly partId: string;
  /** Identifiant de la cote concernée, pour un problème de cote. */
  readonly dimensionId?: string;
}

/**
 * Options de `validateDocument` : celles de `validateContour`, les repères venant de chaque
 * pièce.
 *
 * @example
 * ```ts
 * validateDocument(document, { tolerance: 0.001, minSegmentLength: 0.1 });
 * ```
 * @since 0.1.0
 */
export interface IValidateDocumentOptions extends IFlattenOptions {
  /** Longueur sous laquelle un segment est signalé (mm, défaut `DEFAULT_MIN_SEGMENT_LENGTH`). */
  readonly minSegmentLength?: number;
}
