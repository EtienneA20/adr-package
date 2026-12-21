import * as fc from "fast-check";

import type { ICubicBezier } from "../../bezier";
import type { IVec2 } from "../../vector";

/**
 * Coordonnée de pièce réaliste : jusqu'à ± 1 m, en millimètres, arrondie au nanomètre (pas de
 * nombre sous-normal, sans signification physique et source de faux contre-exemples).
 *
 * @param max - Valeur absolue maximale (défaut 1000 mm).
 * @returns Un générateur de nombres finis.
 * @internal
 */
export function coordinateArbitrary(max = 1000): fc.Arbitrary<number> {
  return fc
    .double({ min: -max, max, noNaN: true, noDefaultInfinity: true })
    .map((value) => Math.round(value * 1e6) / 1e6);
}

/**
 * Point quelconque.
 *
 * @param max - Valeur absolue maximale des coordonnées.
 * @returns Un générateur de points.
 * @internal
 */
export function pointArbitrary(max = 1000): fc.Arbitrary<IVec2> {
  return fc.record({ x: coordinateArbitrary(max), y: coordinateArbitrary(max) });
}

/**
 * Segment de Bézier cubique quelconque (boucles et rebroussements compris).
 *
 * @param max - Valeur absolue maximale des coordonnées.
 * @returns Un générateur de segments.
 * @internal
 */
export function cubicArbitrary(max = 1000): fc.Arbitrary<ICubicBezier> {
  const point = pointArbitrary(max);
  return fc.record({ p0: point, p1: point, p2: point, p3: point });
}

/**
 * Paramètre de courbe dans [0, 1].
 *
 * @returns Un générateur de paramètres.
 * @internal
 */
export function parameterArbitrary(): fc.Arbitrary<number> {
  return fc.double({ min: 0, max: 1, noNaN: true });
}
