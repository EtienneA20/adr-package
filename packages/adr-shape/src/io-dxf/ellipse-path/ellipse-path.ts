import { createArcPath, createCirclePath } from "../../create";
import { transformPath } from "../../edit";
import type { IMatrix2D } from "../../transform";
import { vec2 } from "../../vector";
import type { IDxfCurve } from "../dxf-curve";
import type { IDxfEntity } from "../dxf-reader";
import { dxfNumber } from "../dxf-values";

/** Écart sous lequel un balayage est un tour complet, ou un rapport d'axes vaut 1. */
const ANGLE_EPSILON = 1e-9;

/** Un tour (radians). */
const TURN = 2 * Math.PI;

/**
 * Balayage de l'ellipse, du paramètre de départ au paramètre d'arrivée dans le sens
 * trigonométrique, ramené dans ]0, 2π] (deux paramètres égaux : ellipse complète).
 *
 * @param start - Paramètre de départ (radians).
 * @param end - Paramètre d'arrivée (radians).
 * @returns Le balayage.
 */
function sweepOf(start: number, end: number): number {
  const sweep = (((end - start) % TURN) + TURN) % TURN;
  return sweep < ANGLE_EPSILON ? TURN : sweep;
}

/**
 * Tracé d'une entité ELLIPSE (centre, extrémité du grand axe relative au centre, rapport des
 * axes, paramètres de début et de fin).
 *
 * L'arc est découpé sur le cercle unité (`createArcPath`, au rayon près), puis porté sur
 * l'ellipse par l'affinité de colonnes « grand axe » et « petit axe » : l'image d'une bonne
 * approximation du cercle est une bonne approximation de l'ellipse (tolérance divisée par le
 * demi-grand axe). Le petit axe est le grand axe tourné d'un quart de tour autour de la
 * normale de l'entité (groupe 230) : une normale vers −z le retourne, l'ellipse est alors
 * parcourue dans le sens horaire. Un cercle (rapport 1) garde ses origines d'arc.
 *
 * @param entity - Entité ELLIPSE.
 * @param tolerance - Écart maximal (mm).
 * @param createId - Générateur d'identifiants.
 * @returns Le tracé (fermé pour une ellipse complète) et s'il est approché, ou `undefined`
 * pour une ellipse dégénérée.
 * @internal
 */
export function ellipsePath(
  entity: IDxfEntity,
  tolerance: number,
  createId: () => string,
): IDxfCurve | undefined {
  const { pairs } = entity;
  const major = vec2(dxfNumber(pairs, 11), dxfNumber(pairs, 21));
  const radius = Math.hypot(major.x, major.y);
  const ratio = dxfNumber(pairs, 40, 1);
  if (!(radius > 0 && ratio > 0 && ratio <= 1 + ANGLE_EPSILON)) return undefined;
  const startAngle = dxfNumber(pairs, 41);
  const sweepAngle = sweepOf(startAngle, dxfNumber(pairs, 42, TURN));
  const options = { tolerance: tolerance / radius, createId };
  const unit =
    sweepAngle === TURN
      ? createCirclePath(vec2(0, 0), 1, options)
      : createArcPath({ center: vec2(0, 0), radius: 1, startAngle, sweepAngle }, options);
  const side = dxfNumber(pairs, 230, 1) < 0 ? -ratio : ratio;
  const matrix: IMatrix2D = {
    a: major.x,
    b: major.y,
    c: -major.y * side,
    d: major.x * side,
    e: dxfNumber(pairs, 10),
    f: dxfNumber(pairs, 20),
  };
  return {
    path: transformPath(unit, matrix),
    approximated: Math.abs(ratio - 1) > ANGLE_EPSILON,
  };
}
