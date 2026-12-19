import { itemAt } from "../../assert";
import { EOrientation, pathOrientation } from "../../measure";
import { flattenPath, type IContour, type IFlattenedPath } from "../../path";
import { findCrossings, polygonEdges, windingNumber, type ICrossing } from "../../polygon";
import { vec2Distance } from "../../vector";
import { createIssue } from "../create-issue";
import { pathLabel } from "../path-label";
import type { IValidationIssue } from "../validation-issue";
import { EValidationIssueCode } from "../validation-issue-code";

/** Clé d'une paire de tracés, indépendante de l'ordre. */
type PairKey = string;

/**
 * Nombre maximal d'intersections signalées par paire de tracés : au-delà, deux bords qui se
 * longent rempliraient la liste de milliers de problèmes identiques, sans rien apprendre.
 */
const MAX_REPORTED = 100;

/**
 * Clé d'une paire de tracés.
 *
 * @param a - Index d'un tracé.
 * @param b - Index de l'autre.
 * @returns La clé, plus petit index d'abord.
 */
function pairKey(a: number, b: number): PairKey {
  return `${String(Math.min(a, b))}-${String(Math.max(a, b))}`;
}

/**
 * Aire nulle et sens de parcours de chaque tracé (extérieur trigonométrique, trous horaires).
 *
 * @param contour - Contour aux tracés fermés et finis.
 * @returns Les problèmes et les index des tracés d'aire nulle.
 */
function orientationIssues(contour: IContour): { issues: IValidationIssue[]; degenerate: boolean } {
  const issues: IValidationIssue[] = [];
  let degenerate = false;
  [contour.outer, ...contour.holes].forEach((path, index) => {
    const orientation = pathOrientation(path);
    const location = { anchorId: itemAt(path.anchors, 0).id, t: 0 };
    const expected = index === 0 ? EOrientation.COUNTERCLOCKWISE : EOrientation.CLOCKWISE;
    if (orientation === EOrientation.DEGENERATE) {
      degenerate = true;
      const message = `${pathLabel(index)} délimite une surface d'aire nulle.`;
      issues.push(createIssue(EValidationIssueCode.ZERO_AREA, message, { location }));
    } else if (orientation !== expected) {
      const sense = index === 0 ? "trigonométrique" : "horaire";
      const message = `${pathLabel(index)} devrait être parcouru dans le sens ${sense}.`;
      issues.push(createIssue(EValidationIssueCode.WRONG_ORIENTATION, message, { location }));
    }
  });
  return { issues, degenerate };
}

/**
 * Problèmes d'intersection, un par point distinct (un croisement situé sur un sommet de la
 * polyligne est trouvé par plusieurs paires de côtés : on ne le signale qu'une fois), et
 * {@link MAX_REPORTED} au plus par paire de tracés.
 *
 * @param crossings - Croisements entre côtés.
 * @param flats - Aplatissements des tracés, qui donnent la position de chaque côté.
 * @param tolerance - Distance sous laquelle deux points sont confondus.
 * @returns Les problèmes et les paires de tracés sécants.
 */
function crossingIssues(
  crossings: readonly ICrossing[],
  flats: readonly IFlattenedPath[],
  tolerance: number,
): { issues: IValidationIssue[]; pairs: Set<PairKey> } {
  const issues: IValidationIssue[] = [];
  const pairs = new Set<PairKey>();
  const reported = new Map<PairKey, ICrossing["point"][]>();
  for (const { first, second, point } of crossings) {
    const key = pairKey(first.path, second.path);
    pairs.add(key);
    const points = reported.get(key) ?? [];
    if (points.length >= MAX_REPORTED) continue;
    if (points.some((other) => vec2Distance(other, point) <= tolerance)) continue;
    points.push(point);
    reported.set(key, points);
    const [a, b] = first.path <= second.path ? [first, second] : [second, first];
    const self = a.path === b.path;
    const code = self
      ? EValidationIssueCode.SELF_INTERSECTION
      : EValidationIssueCode.PATHS_INTERSECT;
    const message = self
      ? `${pathLabel(a.path)} se coupe lui-même.`
      : `${pathLabel(a.path)} et ${pathLabel(b.path).toLowerCase()} se coupent.`;
    issues.push(
      createIssue(code, message, {
        location: itemAt(itemAt(flats, a.path).locations, a.source),
        point,
      }),
    );
  }
  return { issues, pairs };
}

/**
 * Trous hors de l'extérieur ou dans un autre trou. Un trou sans intersection avec un autre
 * tracé est entièrement d'un côté de celui-ci : tester un seul de ses points suffit. Les
 * paires sécantes, déjà signalées, sont ignorées.
 *
 * @param flats - Aplatissements des tracés (0 : extérieur).
 * @param pairs - Paires de tracés sécants.
 * @returns Les problèmes de position des trous.
 */
function containmentIssues(
  flats: readonly IFlattenedPath[],
  pairs: ReadonlySet<PairKey>,
): IValidationIssue[] {
  const issues: IValidationIssue[] = [];
  flats.forEach((flat, hole) => {
    if (hole === 0) return;
    const point = itemAt(flat.points, 0);
    const where = { location: itemAt(flat.locations, 0), point };
    const inside = (other: number): boolean =>
      !pairs.has(pairKey(hole, other)) && windingNumber(point, itemAt(flats, other).points) !== 0;
    if (!pairs.has(pairKey(hole, 0)) && !inside(0)) {
      const message = `${pathLabel(hole)} est hors de l'extérieur.`;
      issues.push(createIssue(EValidationIssueCode.HOLE_OUTSIDE, message, where));
    }
    flats.forEach((_, other) => {
      if (other !== 0 && other !== hole && inside(other)) {
        const message = `${pathLabel(hole)} est à l'intérieur du trou n° ${String(other)}.`;
        issues.push(createIssue(EValidationIssueCode.NESTED_HOLE, message, where));
      }
    });
  });
  return issues;
}

/**
 * Problèmes géométriques d'un contour structurellement valide (tracés fermés, finis, assez
 * d'ancres) : aire nulle, sens de parcours, intersections, position des trous.
 *
 * Les intersections sont cherchées sur les polylignes aplaties à `tolerance` : l'erreur de
 * détection est bornée par cette tolérance. Un tracé d'aire nulle arrête l'analyse : ses
 * côtés se superposent et chaque test signalerait le même défaut.
 *
 * @param contour - Contour.
 * @param tolerance - Tolérance d'aplatissement (mm).
 * @returns Les problèmes.
 * @internal
 */
export function geometryIssues(contour: IContour, tolerance: number): IValidationIssue[] {
  const orientation = orientationIssues(contour);
  if (orientation.degenerate) return orientation.issues;
  const flats = [contour.outer, ...contour.holes].map((path) => flattenPath(path, { tolerance }));
  const edges = flats.flatMap((flat, index) => polygonEdges(flat.points, index));
  const crossings = crossingIssues(findCrossings(edges), flats, tolerance);
  return [...orientation.issues, ...crossings.issues, ...containmentIssues(flats, crossings.pairs)];
}
