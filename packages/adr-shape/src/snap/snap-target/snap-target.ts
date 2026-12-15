import type { IVec2 } from "../../vector";
import type { ESnapKind } from "../snap-kind";

/**
 * Point aimantable du document : ancre, point nommé ou milieu de segment, dans le repère du
 * document.
 *
 * @example
 * ```ts
 * const target: ISnapTarget = { kind: ESnapKind.ANCHOR, position: vec2(10, 0), partId: "p1", anchorId: "a1" };
 * ```
 * @since 0.1.0
 */
export interface ISnapTarget {
  /** Type de cible : `ANCHOR`, `NAMED_POINT` ou `MIDPOINT`. */
  readonly kind: ESnapKind;
  /** Position dans le repère du document (mm). */
  readonly position: IVec2;
  /** Pièce de la cible. */
  readonly partId: string;
  /** Ancre visée (`ANCHOR`) ou ancre de départ du segment (`MIDPOINT`). */
  readonly anchorId?: string;
  /** Nom du point (`NAMED_POINT`). */
  readonly name?: string;
}
