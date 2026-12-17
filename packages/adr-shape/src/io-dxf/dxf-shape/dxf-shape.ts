import { itemAt } from "../../assert";
import { flattenBezier, isBezierLinear, type ICubicBezier } from "../../bezier";
import { pathSegments, type IPath } from "../../path";
import { EPSILON } from "../../units";
import { vec2Distance, type IVec2 } from "../../vector";
import { arcBulge } from "../bulge-arc";
import type { IPolylineVertex } from "../polyline-path";

/**
 * Forme écrite dans tous les formats DXF : cercle, ou polyligne à renflements.
 *
 * @internal
 */
export type FlatDxfShape =
  | { readonly kind: "circle"; readonly center: IVec2; readonly radius: number }
  | {
      readonly kind: "polyline";
      readonly closed: boolean;
      readonly vertices: readonly IPolylineVertex[];
    };

/**
 * Forme écrite dans un DXF R2000 : forme plate, ou chaîne de segments de Bézier cubiques mis
 * bout à bout (spline de degré 3).
 *
 * @internal
 */
export type DxfShape =
  FlatDxfShape | { readonly kind: "spline"; readonly controls: readonly IVec2[] };

/**
 * Formes d'un calque : celles des contours d'une pièce.
 *
 * @typeParam TShape - Type des formes.
 * @internal
 */
export interface IDxfLayerShapes<TShape extends DxfShape = DxfShape> {
  readonly layer: string;
  readonly shapes: readonly TShape[];
}

/** Segment d'un tracé fermé : sa courbe et son renflement s'il est droit ou circulaire. */
interface ISegment {
  readonly curve: ICubicBezier;
  /** Renflement d'un segment droit (0) ou circulaire ; absent pour une cubique libre. */
  readonly bulge: number | undefined;
}

/** Segment droit ou circulaire, de renflement connu. */
interface IPlainSegment extends ISegment {
  readonly bulge: number;
}

/**
 * Segment droit ou circulaire.
 *
 * @param segment - Segment.
 * @returns Vrai s'il a un renflement.
 */
function isPlain(segment: ISegment): segment is IPlainSegment {
  return segment.bulge !== undefined;
}

/**
 * Sommets d'une suite de segments droits ou circulaires : départ de chacun et son renflement.
 *
 * @param segments - Segments.
 * @returns Les sommets.
 */
function plainVertices(segments: readonly IPlainSegment[]): IPolylineVertex[] {
  return segments.map(({ curve, bulge }) => ({ position: curve.p0, bulge }));
}

/**
 * Segments d'un tracé fermé, classés : origine d'arc (renflement exact), droit, ou cubique.
 *
 * @param path - Tracé fermé.
 * @returns Les segments.
 */
function segmentsOf(path: IPath): ISegment[] {
  return pathSegments(path).map((curve, index) => {
    const { arc } = itemAt(path.anchors, index);
    if (arc) return { curve, bulge: arcBulge(arc.sweepAngle) };
    return { curve, bulge: isBezierLinear(curve) ? 0 : undefined };
  });
}

/**
 * Cercle complet : toutes les ancres portent la même origine d'arc (centre, rayon) et leurs
 * balayages font un tour.
 *
 * @param path - Tracé fermé.
 * @returns Le cercle, ou `undefined`.
 */
function fullCircle(path: IPath): FlatDxfShape | undefined {
  const first = path.anchors[0]?.arc;
  if (first === undefined) return undefined;
  const tolerance = EPSILON * Math.max(1, first.radius);
  let sweep = 0;
  for (const { arc } of path.anchors) {
    const same =
      arc !== undefined &&
      vec2Distance(arc.center, first.center) <= tolerance &&
      Math.abs(arc.radius - first.radius) <= tolerance;
    if (!same) return undefined;
    sweep += arc.sweepAngle;
  }
  const turn = Math.abs(Math.abs(sweep) - 2 * Math.PI) <= 1e-9;
  return turn ? { kind: "circle", center: first.center, radius: first.radius } : undefined;
}

/**
 * Polyligne fermée aplatie (R12) : sommets des segments droits et circulaires, et points de
 * l'aplatissement des cubiques, à `tolerance` près (formule de Wang).
 *
 * @param segments - Segments du tracé.
 * @param tolerance - Écart maximal (mm).
 * @returns La polyligne.
 */
function flatPolyline(segments: readonly ISegment[], tolerance: number): FlatDxfShape {
  const vertices = segments.flatMap(({ curve, bulge }): IPolylineVertex[] => {
    if (bulge !== undefined) return [{ position: curve.p0, bulge }];
    return flattenBezier(curve, { tolerance })
      .points.slice(0, -1)
      .map((position) => ({ position, bulge: 0 }));
  });
  return { kind: "polyline", closed: true, vertices };
}

/**
 * Forme d'une suite de segments de même nature : polyligne ouverte, ou spline dont les points
 * de contrôle sont ceux des cubiques mis bout à bout (nœuds triples aux jonctions).
 *
 * @param run - Segments consécutifs, tous cubiques ou tous à renflement.
 * @returns La forme.
 */
function runShape(run: readonly ISegment[]): DxfShape {
  if (itemAt(run, 0).bulge === undefined) {
    const controls = [itemAt(run, 0).curve.p0];
    for (const { curve } of run) controls.push(curve.p1, curve.p2, curve.p3);
    return { kind: "spline", controls };
  }
  const end = { position: itemAt(run, run.length - 1).curve.p3, bulge: 0 };
  return {
    kind: "polyline",
    closed: false,
    vertices: [...plainVertices(run.filter(isPlain)), end],
  };
}

/**
 * Formes exactes d'un tracé fermé contenant des cubiques (R2000) : suites de segments à
 * renflement (polylignes ouvertes) et suites de cubiques (splines), qui se referment bout à
 * bout. La lecture les rechaîne (`importDxf`).
 *
 * @param segments - Segments du tracé, au moins une cubique.
 * @returns Les formes.
 */
function exactRuns(segments: readonly ISegment[]): DxfShape[] {
  const cubic = segments.map((segment) => !isPlain(segment));
  const count = segments.length;
  const start = Math.max(
    0,
    cubic.findIndex((value, index) => value !== cubic[(index + count - 1) % count]),
  );
  const runs: ISegment[][] = [];
  for (let offset = 0; offset < count; offset++) {
    const index = (start + offset) % count;
    const segment = itemAt(segments, index);
    const previous = runs.at(-1);
    if (offset > 0 && previous && cubic[index] === cubic[(index + count - 1) % count]) {
      previous.push(segment);
    } else {
      runs.push([segment]);
    }
  }
  return runs.map(runShape);
}

/**
 * Forme d'un tracé fermé sans cubique libre : un cercle s'il en est un, sinon une polyligne
 * fermée à renflements (arcs exacts).
 *
 * @param path - Tracé fermé.
 * @param segments - Ses segments.
 * @returns La forme, ou `undefined` si le tracé contient une cubique.
 */
function plainShape(path: IPath, segments: readonly ISegment[]): FlatDxfShape | undefined {
  const circle = fullCircle(path);
  if (circle) return circle;
  const plain = segments.filter(isPlain);
  if (plain.length < segments.length) return undefined;
  return { kind: "polyline", closed: true, vertices: plainVertices(plain) };
}

/**
 * Forme R12 d'un tracé fermé : cercle, polyligne fermée à renflements, ou polyligne fermée où
 * les cubiques libres sont aplaties à `tolerance` près.
 *
 * @param path - Tracé fermé (mm).
 * @param tolerance - Écart maximal de l'aplatissement (mm).
 * @returns La forme.
 * @internal
 */
export function flatShape(path: IPath, tolerance: number): FlatDxfShape {
  const segments = segmentsOf(path);
  return plainShape(path, segments) ?? flatPolyline(segments, tolerance);
}

/**
 * Formes R2000 exactes d'un tracé fermé : cercle, polyligne fermée à renflements, ou, s'il
 * contient des cubiques libres, des polylignes et des splines mises bout à bout.
 *
 * @param path - Tracé fermé (mm).
 * @returns Les formes.
 * @internal
 */
export function exactShapes(path: IPath): DxfShape[] {
  const segments = segmentsOf(path);
  const plain = plainShape(path, segments);
  return plain ? [plain] : exactRuns(segments);
}
