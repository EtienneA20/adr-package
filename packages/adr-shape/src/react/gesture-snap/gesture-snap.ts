import { EAxis } from "../../edit";
import { ESnapKind, type ISnapIndex, type ISnapResult, snapPoint } from "../../snap";
import { type IVec2, vec2 } from "../../vector";
import type { IRulerGuide } from "../ruler-guide";
import type { IShapeEditorStore } from "../shape-editor-store";

/**
 * Point d'un geste à aimanter.
 *
 * @internal
 */
export interface IGesturePoint {
  /** Point visé (mm). */
  readonly point: IVec2;
  /** Point de départ du geste (aimantation angulaire). */
  readonly origin: IVec2;
  /** Vrai pour ignorer l'aimantation (Alt enfoncée). */
  readonly bypass: boolean;
  /** Repères qui attirent le point (défaut : ceux de l'éditeur). */
  readonly rulerGuides?: readonly IRulerGuide[];
}

/** Aimantations qui visent un point précis : elles l'emportent sur un repère. */
const POINT_KINDS: readonly ESnapKind[] = [
  ESnapKind.ANCHOR,
  ESnapKind.NAMED_POINT,
  ESnapKind.MIDPOINT,
];

/**
 * Pose sur les repères de l'éditeur les axes d'un point qui sont à portée.
 *
 * @param target - Point visé.
 * @param result - Aimantation au document.
 * @param guides - Repères.
 * @param radius - Rayon (mm).
 * @returns Le point et les aides, repères compris.
 */
function snapToGuides(
  target: IVec2,
  result: ISnapResult,
  guides: readonly IRulerGuide[],
  radius: number,
): Pick<ISnapResult, "point" | "guides"> {
  if (result.kinds.some((kind) => POINT_KINDS.includes(kind))) return result;
  const nearest = (axis: EAxis, value: number): number | undefined =>
    guides
      .filter((guide) => guide.axis === axis && Math.abs(guide.position - value) <= radius)
      .sort((a, b) => Math.abs(a.position - value) - Math.abs(b.position - value))[0]?.position;
  const x = nearest(EAxis.X, target.x);
  const y = nearest(EAxis.Y, target.y);
  if (x === undefined && y === undefined) return result;
  const point = vec2(x ?? result.point.x, y ?? result.point.y);
  return { point, guides: [{ kind: ESnapKind.ALIGNMENT, from: point, to: point }] };
}

/**
 * Aimante un point d'un geste selon les réglages du store et publie les aides à afficher. Le
 * point se pose aussi sur les repères tirés des règles. Le rayon en pixels est converti en millimètres au zoom courant, pour un comportement constant
 * à l'écran ; Alt (`bypass`) ou des réglages désactivés laissent le point libre.
 *
 * @param store - Store de l'éditeur.
 * @param index - Cibles d'aimantation, construites au début du geste.
 * @param target - Point visé, départ du geste et contournement.
 * @returns Le point aimanté, ou `point` sans aimantation.
 * @internal
 */
export function snapGesturePoint(
  store: IShapeEditorStore,
  index: ISnapIndex,
  { point, origin, bypass, ...target }: IGesturePoint,
): IVec2 {
  const { snapping, viewport, rulerGuides } = store.getState();
  const { enabled, radius, ...options } = snapping;
  if (!enabled || bypass) {
    store.setGuides([]);
    return point;
  }
  const reach = radius / viewport.zoom;
  const snapped = snapPoint(point, index, { ...options, radius: reach, origin });
  const result = snapToGuides(point, snapped, target.rulerGuides ?? rulerGuides, reach);
  store.setGuides(result.guides);
  return result.point;
}
