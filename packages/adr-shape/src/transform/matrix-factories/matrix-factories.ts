import { EShapeErrorCode, ShapeError } from "../../errors";
import { EPSILON } from "../../units";
import { type IVec2, vec2Length } from "../../vector";
import type { IMatrix2D } from "../matrix-2d";

/**
 * Droite infinie : un point de passage et une direction (non nulle, pas forcément unitaire).
 * Sert d'axe de symétrie.
 *
 * @example
 * ```ts
 * const verticalAxis: ILine = { point: vec2(0, 0), direction: vec2(0, 1) };
 * ```
 * @since 0.1.0
 */
export interface ILine {
  /** Point de passage (mm). */
  readonly point: IVec2;
  /** Direction de la droite. */
  readonly direction: IVec2;
}

/**
 * Matrice de translation.
 *
 * @param dx - Déplacement en x (mm).
 * @param dy - Déplacement en y (mm).
 * @returns La matrice de translation.
 * @example
 * ```ts
 * applyToPoint(translationMatrix(5, -2), vec2(0, 0)); // { x: 5, y: -2 }
 * ```
 * @since 0.1.0
 */
export function translationMatrix(dx: number, dy: number): IMatrix2D {
  return { a: 1, b: 0, c: 0, d: 1, e: dx, f: dy };
}

/**
 * Matrice de rotation autour d'un centre.
 *
 * @param angle - Angle en radians (positif : sens trigonométrique).
 * @param origin - Centre de rotation (défaut : l'origine).
 * @returns La matrice de rotation.
 * @example
 * ```ts
 * applyToPoint(rotationMatrix(Math.PI / 2), vec2(1, 0)); // ≈ { x: 0, y: 1 }
 * ```
 * @since 0.1.0
 */
export function rotationMatrix(angle: number, origin: IVec2 = { x: 0, y: 0 }): IMatrix2D {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    a: cos,
    b: sin,
    c: -sin,
    d: cos,
    e: origin.x - (cos * origin.x - sin * origin.y),
    f: origin.y - (sin * origin.x + cos * origin.y),
  };
}

/**
 * Matrice de mise à l'échelle depuis un point fixe.
 *
 * @param sx - Facteur en x (négatif : symétrie par rapport à l'axe vertical passant par
 * `origin`).
 * @param sy - Facteur en y.
 * @param origin - Point fixe (défaut : l'origine).
 * @returns La matrice de mise à l'échelle.
 * @example
 * ```ts
 * applyToPoint(scalingMatrix(2, 2, vec2(10, 10)), vec2(11, 10)); // { x: 12, y: 10 }
 * ```
 * @since 0.1.0
 */
export function scalingMatrix(sx: number, sy: number, origin: IVec2 = { x: 0, y: 0 }): IMatrix2D {
  return { a: sx, b: 0, c: 0, d: sy, e: origin.x * (1 - sx), f: origin.y * (1 - sy) };
}

/**
 * Matrice de symétrie par rapport à une droite.
 *
 * @param axis - Axe de symétrie.
 * @returns La matrice de symétrie (elle inverse l'orientation : voir {@link isMirroring}).
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la direction de l'axe est nulle.
 * @example
 * ```ts
 * const axis = { point: vec2(10, 0), direction: vec2(0, 1) };
 * applyToPoint(mirrorMatrix(axis), vec2(12, 3)); // ≈ { x: 8, y: 3 }
 * ```
 * @since 0.1.0
 */
export function mirrorMatrix(axis: ILine): IMatrix2D {
  const length = vec2Length(axis.direction);
  if (!(length >= EPSILON)) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_ARGUMENT,
      "La direction de l'axe de symétrie ne doit pas être nulle.",
      { direction: axis.direction },
    );
  }
  const ux = axis.direction.x / length;
  const uy = axis.direction.y / length;
  const a = 2 * ux * ux - 1;
  const b = 2 * ux * uy;
  const d = 2 * uy * uy - 1;
  const { x, y } = axis.point;
  return { a, b, c: b, d, e: x - (a * x + b * y), f: y - (b * x + d * y) };
}
