import { idGeneratorOf } from "../../id";
import { EAnchorKind, type IArcOrigin, type IPath } from "../../path";
import type { IVec2 } from "../../vector";
import { arcAnchors } from "../arc-anchors";
import { createPath } from "../create-path";
import type { IIdOptions } from "../id-options";

/**
 * Options des fonctions qui créent des arcs et des cercles.
 *
 * @example
 * ```ts
 * const options: ICreateArcPathOptions = { tolerance: 0.001 };
 * ```
 * @since 0.1.0
 */
export interface ICreateArcPathOptions extends IIdOptions {
  /**
   * Écart radial maximal entre les cubiques et l'arc exact, en mm (défaut
   * `DEFAULT_ARC_TOLERANCE`). Fixe le nombre de segments : au moins un par quart de tour.
   */
  readonly tolerance?: number;
}

/**
 * Crée un arc de cercle ouvert, dont chaque segment porte son origine d'arc (exportable en
 * vrai arc).
 *
 * @param arc - Centre, rayon, angle de départ et balayage signé (positif : sens
 * trigonométrique).
 * @param options - Tolérance et générateur d'identifiants.
 * @returns Le tracé ouvert, du départ à la fin du balayage.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si le rayon ou la tolérance n'est pas
 * strictement positif, si le balayage est nul ou si une valeur n'est pas finie.
 * @example
 * ```ts
 * // Demi-cercle de rayon 20 mm, de 0 à π :
 * createArcPath({ center: vec2(0, 0), radius: 20, startAngle: 0, sweepAngle: Math.PI });
 * ```
 * @since 0.1.0
 */
export function createArcPath(arc: IArcOrigin, options: ICreateArcPathOptions = {}): IPath {
  const anchors = arcAnchors(arc, {
    tolerance: options.tolerance,
    createId: idGeneratorOf(options),
    endKind: EAnchorKind.CORNER,
  });
  return createPath(anchors, false);
}

/**
 * Crée un cercle fermé, parcouru dans le sens trigonométrique depuis l'angle 0, dont chaque
 * segment porte son origine d'arc (exportable en vrai cercle).
 *
 * @param center - Centre (mm).
 * @param radius - Rayon (mm).
 * @param options - Tolérance et générateur d'identifiants.
 * @returns Le tracé fermé (au moins 4 ancres `SYMMETRIC`).
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si le rayon ou la tolérance n'est pas
 * strictement positif, ou si une valeur n'est pas finie.
 * @example
 * ```ts
 * const hole = createCirclePath(vec2(20, 25), 4); // perçage de 8 mm
 * ```
 * @since 0.1.0
 */
export function createCirclePath(
  center: IVec2,
  radius: number,
  options: ICreateArcPathOptions = {},
): IPath {
  const anchors = arcAnchors(
    { center, radius, startAngle: 0, sweepAngle: 2 * Math.PI },
    {
      tolerance: options.tolerance,
      createId: idGeneratorOf(options),
      endKind: EAnchorKind.SYMMETRIC,
      closed: true,
    },
  );
  return createPath(anchors, true);
}
