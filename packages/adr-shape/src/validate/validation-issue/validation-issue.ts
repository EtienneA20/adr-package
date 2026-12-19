import type { IFlattenOptions } from "../../bezier";
import type { IEdgeRange, INamedPoint, IPathLocation } from "../../path";
import type { IVec2 } from "../../vector";
import type { EIssueSeverity } from "../issue-severity";
import type { EValidationIssueCode } from "../validation-issue-code";

/**
 * Problème localisé détecté par `validateContour`, affichable dans l'éditeur.
 *
 * @example
 * ```ts
 * for (const issue of validateContour(contour)) console.warn(issue.message, issue.point);
 * ```
 * @since 0.1.0
 */
export interface IValidationIssue {
  /** Code stable du problème. */
  readonly code: EValidationIssueCode;
  /** Gravité. */
  readonly severity: EIssueSeverity;
  /** Message en français, prêt à afficher. */
  readonly message: string;
  /** Position du problème sur un tracé, quand elle existe. */
  readonly location?: IPathLocation;
  /** Point du problème (intersection…), en mm. */
  readonly point?: IVec2;
}

/**
 * Options de `validateContour`.
 *
 * `tolerance` (aplatissement, défaut `DEFAULT_FLATTEN_TOLERANCE`) borne l'erreur de détection
 * des intersections : deux courbes plus proches que cette tolérance peuvent être signalées
 * comme sécantes. C'est aussi l'écart admis entre une origine d'arc et son segment.
 *
 * @example
 * ```ts
 * validateContour(contour, { tolerance: 0.001, minSegmentLength: 0.1 });
 * ```
 * @since 0.1.0
 */
export interface IValidateContourOptions extends IFlattenOptions {
  /** Longueur sous laquelle un segment est signalé (mm, défaut `DEFAULT_MIN_SEGMENT_LENGTH`). */
  readonly minSegmentLength?: number;
  /** Points nommés dont on vérifie que l'ancre existe. */
  readonly namedPoints?: readonly INamedPoint[];
  /** Plages de bord dont on vérifie les ancres (sur un même tracé). */
  readonly edgeRanges?: readonly IEdgeRange[];
}
