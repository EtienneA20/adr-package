import { assertFinite, assertPositive } from "../../assert";
import { bezierPoint } from "../../bezier";
import { EShapeErrorCode, ShapeError } from "../../errors";
import { EAnchorKind, type IAnchor, type IArcOrigin } from "../../path";
import { DEFAULT_ARC_TOLERANCE } from "../../units";
import { type IVec2, vec2Distance } from "../../vector";

/** Balayage maximal d'un segment : un quart de tour (au-delà, l'approximation se dégrade vite). */
const MAX_SWEEP_PER_SEGMENT = Math.PI / 2;
/** Échantillons pour mesurer l'écart radial d'un segment type. */
const ERROR_SAMPLES = 32;
/**
 * Marge sur la tolérance : l'écart est mesuré sur des échantillons, le vrai maximum peut se
 * trouver entre deux d'entre eux.
 */
const SAMPLING_MARGIN = 0.9;
/**
 * Écart relatif au rayon en dessous duquel on ne descend pas : sous le bruit de la double
 * précision (environ 1e-16 × rayon), ajouter des segments ne réduit plus l'écart mesuré et la
 * recherche ne finirait jamais (cercle de rayon 1e15 d'un fichier hostile).
 */
const RELATIVE_PRECISION = 1e-12;

/**
 * Longueur signée des poignées d'une cubique qui approche un arc de balayage `sweep` sur un
 * cercle de rayon 1 : k = 4/3 · tan(sweep / 4), valeur classique qui place le milieu de la
 * cubique sur le cercle (M. Goldapp, « Approximation of circular arcs by cubic polynomials »,
 * CAGD, 1991, qui en borne l'erreur radiale).
 *
 * @param sweep - Balayage d'un segment (radians).
 * @returns Le coefficient k (du signe de `sweep`).
 */
function handleRatio(sweep: number): number {
  return (4 / 3) * Math.tan(sweep / 4);
}

/**
 * Écart radial maximal d'un segment type de balayage `sweep` sur un cercle de rayon `radius`.
 *
 * @param sweep - Balayage d'un segment (radians).
 * @param radius - Rayon (mm).
 * @returns L'écart maximal (mm).
 */
function radialError(sweep: number, radius: number): number {
  const k = handleRatio(sweep) * radius;
  const end = { x: radius * Math.cos(sweep), y: radius * Math.sin(sweep) };
  const curve = {
    p0: { x: radius, y: 0 },
    p1: { x: radius, y: k },
    p2: { x: end.x + k * Math.sin(sweep), y: end.y - k * Math.cos(sweep) },
    p3: end,
  };
  let error = 0;
  for (let index = 1; index < ERROR_SAMPLES; index++) {
    const point = bezierPoint(curve, index / ERROR_SAMPLES);
    error = Math.max(error, Math.abs(vec2Distance(point, { x: 0, y: 0 }) - radius));
  }
  return error;
}

/**
 * Nombre de segments pour approcher un arc à la tolérance près : au moins un par quart de
 * tour, puis autant que nécessaire (l'écart décroît comme la puissance 6 du balayage), dans la
 * limite de la précision des nombres.
 *
 * @param arc - Arc complet.
 * @param tolerance - Écart radial maximal (mm).
 * @returns Le nombre de segments.
 */
function segmentCountFor(arc: IArcOrigin, tolerance: number): number {
  const limit = Math.max(tolerance * SAMPLING_MARGIN, arc.radius * RELATIVE_PRECISION);
  let count = Math.max(1, Math.ceil(Math.abs(arc.sweepAngle) / MAX_SWEEP_PER_SEGMENT));
  while (radialError(arc.sweepAngle / count, arc.radius) > limit) count++;
  return count;
}

/**
 * Vérifie les paramètres d'un arc.
 *
 * @param arc - Arc.
 * @param tolerance - Tolérance d'approximation.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si un paramètre est invalide.
 */
function assertArc(arc: IArcOrigin, tolerance: number): void {
  assertFinite(arc.center.x, "center.x");
  assertFinite(arc.center.y, "center.y");
  assertPositive(arc.radius, "radius");
  assertFinite(arc.startAngle, "startAngle");
  assertFinite(arc.sweepAngle, "sweepAngle");
  assertPositive(tolerance, "tolerance");
  if (arc.sweepAngle === 0) {
    throw new ShapeError(EShapeErrorCode.INVALID_ARGUMENT, "Le balayage de l'arc est nul.", {
      sweepAngle: 0,
    });
  }
}

/**
 * Ancres d'un arc découpé en `n` segments, chaque segment portant son origine d'arc.
 *
 * Arc ouvert : `n + 1` ancres, intérieures `SYMMETRIC`, extrémités de type `endKind` à
 * poignée extérieure nulle. Cercle (`closed`, balayage d'un tour) : `n` ancres `SYMMETRIC`,
 * la fermeture du tracé fournit le dernier segment.
 *
 * @param arc - Arc complet.
 * @param options - `tolerance` (écart radial maximal en mm, défaut `DEFAULT_ARC_TOLERANCE`),
 *   `createId` (générateur d'identifiants), `endKind` (type des deux ancres d'extrémité
 *   d'un arc ouvert) et `closed` (cercle complet, sans ancre d'extrémité).
 * @returns Les ancres, dans le sens du balayage.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si un paramètre de l'arc est invalide.
 * @internal
 */
export function arcAnchors(
  arc: IArcOrigin,
  options: {
    tolerance?: number | undefined;
    createId: () => string;
    endKind: EAnchorKind;
    closed?: boolean;
  },
): IAnchor[] {
  const tolerance = options.tolerance ?? DEFAULT_ARC_TOLERANCE;
  assertArc(arc, tolerance);
  const count = segmentCountFor(arc, tolerance);
  const step = arc.sweepAngle / count;
  const k = handleRatio(step) * arc.radius;
  const closed = options.closed ?? false;
  return Array.from({ length: closed ? count : count + 1 }, (_, index) => {
    const angle = arc.startAngle + step * index;
    const tangent: IVec2 = { x: -Math.sin(angle) * k, y: Math.cos(angle) * k };
    const isFirst = !closed && index === 0;
    const isLast = !closed && index === count;
    const anchor: IAnchor = {
      id: options.createId(),
      position: {
        x: arc.center.x + arc.radius * Math.cos(angle),
        y: arc.center.y + arc.radius * Math.sin(angle),
      },
      handleIn: isFirst ? { x: 0, y: 0 } : { x: -tangent.x, y: -tangent.y },
      handleOut: isLast ? { x: 0, y: 0 } : tangent,
      kind: isFirst || isLast ? options.endKind : EAnchorKind.SYMMETRIC,
    };
    return isLast ? anchor : { ...anchor, arc: { ...arc, startAngle: angle, sweepAngle: step } };
  });
}
