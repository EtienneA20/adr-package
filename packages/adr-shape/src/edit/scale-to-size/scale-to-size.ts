import { assertPositive } from "../../assert";
import { EShapeErrorCode, ShapeError } from "../../errors";
import { pathBounds } from "../../measure";
import type { IContour } from "../../path";
import { scalingMatrix } from "../../transform";
import { EPSILON } from "../../units";
import type { IVec2 } from "../../vector";
import { EAxis } from "../axis";
import { transformContour } from "../transform-path";

/**
 * Options de `scaleToSize`.
 *
 * @example
 * ```ts
 * const options: IScaleToSizeOptions = { axis: EAxis.X, size: 210, proportional: true };
 * ```
 * @since 0.1.0
 */
export interface IScaleToSizeOptions {
  /** Dimension imposée : largeur (`X`) ou hauteur (`Y`) de l'extérieur. */
  readonly axis: EAxis;
  /** Taille visée (mm), strictement positive. */
  readonly size: number;
  /** Point fixe (défaut : coin inférieur gauche de la boîte englobante de l'extérieur). */
  readonly origin?: IVec2;
  /** Garder les proportions (défaut `true`) ; sinon seule la dimension visée change. */
  readonly proportional?: boolean;
}

/**
 * Met un contour à l'échelle pour qu'une de ses dimensions atteigne une taille donnée
 * (« longueur totale = 210 mm »). La dimension est mesurée sur la boîte englobante exacte de
 * l'extérieur. Une échelle non proportionnelle supprime les origines d'arc (voir
 * `transformPath`).
 *
 * @param contour - Contour.
 * @param options - Axe, taille, point fixe et proportionnalité.
 * @returns Le contour mis à l'échelle.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la taille n'est pas strictement positive ;
 * `INVALID_PATH` si la dimension actuelle est nulle ou si l'extérieur n'a aucune ancre.
 * @example
 * ```ts
 * const resized = scaleToSize(contour, { axis: EAxis.X, size: 210 });
 * ```
 * @since 0.1.0
 */
export function scaleToSize(contour: IContour, options: IScaleToSizeOptions): IContour {
  assertPositive(options.size, "size");
  const bounds = pathBounds(contour.outer);
  const current = options.axis === EAxis.X ? bounds.maxX - bounds.minX : bounds.maxY - bounds.minY;
  if (current < EPSILON) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_PATH,
      "La dimension à mettre à l'échelle est nulle.",
      {
        axis: options.axis,
      },
    );
  }
  const factor = options.size / current;
  const proportional = options.proportional ?? true;
  const sx = proportional || options.axis === EAxis.X ? factor : 1;
  const sy = proportional || options.axis === EAxis.Y ? factor : 1;
  const origin = options.origin ?? { x: bounds.minX, y: bounds.minY };
  return transformContour(contour, scalingMatrix(sx, sy, origin));
}
