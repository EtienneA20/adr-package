import { bezierDerivative, bezierPoint, type ICubicBezier } from "../../bezier";
import { EShapeErrorCode, ShapeError } from "../../errors";
import { pathSegments, type IPath } from "../../path";
import { vec2Sub, type IVec2 } from "../../vector";
import { gaussLegendre } from "../gauss-legendre";

/**
 * Aire signée et moments du premier ordre de la surface bordée par un tracé fermé, dans un
 * repère d'origine `origin`.
 *
 * @internal
 */
export interface IPathMoments {
  /** Aire signée (positive dans le sens trigonométrique). */
  readonly area: number;
  /** Moment `∬ x dA` (signé comme l'aire). */
  readonly mx: number;
  /** Moment `∬ y dA` (signé comme l'aire). */
  readonly my: number;
}

/**
 * Intégrales de contour d'un segment, en coordonnées relatives à `origin`.
 *
 * @param segment - Segment.
 * @param origin - Origine du repère de calcul.
 * @returns Les contributions du segment à l'aire et aux moments.
 */
function segmentMoments(segment: ICubicBezier, origin: IVec2): IPathMoments {
  const integrate = (f: (point: IVec2, velocity: IVec2) => number): number =>
    gaussLegendre(
      (t) => f(vec2Sub(bezierPoint(segment, t), origin), bezierDerivative(segment, t)),
      0,
      1,
    );
  return {
    area: integrate((p, v) => (p.x * v.y - p.y * v.x) / 2),
    mx: integrate((p, v) => (p.x * p.x * v.y) / 2),
    my: integrate((p, v) => (-p.y * p.y * v.x) / 2),
  };
}

/**
 * Aire signée et moments exacts d'un tracé fermé, par la formule de Green appliquée à chaque
 * cubique : `A = ½∮(x dy − y dx)`, `∬x dA = ½∮x² dy`, `∬y dA = −½∮y² dx`.
 *
 * Les intégrandes sont des polynômes de degré 5 (aire) et 8 (moments) en `t` : la quadrature
 * de Gauss-Legendre à 8 points (exacte jusqu'au degré 15) les intègre exactement, sans
 * aplatissement. Le calcul se fait relativement à `origin` (une ancre du tracé) pour éviter
 * les pertes de précision loin de l'origine du repère.
 *
 * @param path - Tracé fermé.
 * @param origin - Origine du repère de calcul.
 * @returns L'aire signée et les moments, relatifs à `origin`.
 * @throws {@link ShapeError} `INVALID_PATH` si le tracé est ouvert.
 * @internal
 */
export function pathMoments(path: IPath, origin: IVec2): IPathMoments {
  if (!path.closed) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_PATH,
      "L'aire n'est définie que pour un tracé fermé.",
    );
  }
  let area = 0;
  let mx = 0;
  let my = 0;
  for (const segment of pathSegments(path)) {
    const moments = segmentMoments(segment, origin);
    area += moments.area;
    mx += moments.mx;
    my += moments.my;
  }
  return { area, mx, my };
}
