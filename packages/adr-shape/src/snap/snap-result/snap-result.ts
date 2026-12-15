import type { IVec2 } from "../../vector";
import type { ESnapKind } from "../snap-kind";
import type { ISnapTarget } from "../snap-target";

/**
 * Trait d'aide à afficher pendant un geste : ligne d'alignement, direction d'angle, ou point
 * visé (`from` et `to` confondus).
 *
 * @example
 * ```ts
 * for (const guide of result.guides) drawLine(guide.from, guide.to);
 * ```
 * @since 0.1.0
 */
export interface ISnapGuide {
  /** Type d'aimantation qui a produit le trait. */
  readonly kind: ESnapKind;
  /** Début du trait (repère du document). */
  readonly from: IVec2;
  /** Fin du trait : le point aimanté. */
  readonly to: IVec2;
}

/**
 * Résultat de `snapPoint`.
 *
 * @example
 * ```ts
 * const { point, guides } = snapPoint(pointer, index, options);
 * ```
 * @since 0.1.0
 */
export interface ISnapResult {
  /** Point aimanté, ou le point d'origine si rien n'est à portée. */
  readonly point: IVec2;
  /** Types appliqués (un par axe au plus, ou une cible ponctuelle) ; vide si rien. */
  readonly kinds: readonly ESnapKind[];
  /** Cibles retenues (cible ponctuelle, ou points d'alignement). */
  readonly targets: readonly ISnapTarget[];
  /** Traits d'aide à afficher. */
  readonly guides: readonly ISnapGuide[];
}
