import { idGeneratorOf } from "../../id";
import type { IPath } from "../../path";
import type { IVec2 } from "../../vector";
import { createAnchor } from "../create-anchor";
import { createPath } from "../create-path";
import type { IIdOptions } from "../id-options";

/**
 * Options de {@link createPolylinePath}.
 *
 * @example
 * ```ts
 * const options: ICreatePolylinePathOptions = { closed: false };
 * ```
 * @since 0.1.0
 */
export interface ICreatePolylinePathOptions extends IIdOptions {
  /** Fermé (défaut : `true`). */
  readonly closed?: boolean;
}

/**
 * Crée un tracé fait de droites (polygone ou ligne brisée) : une ancre `SHARP` par point.
 *
 * @param points - Sommets, dans le sens de parcours.
 * @param options - Fermeture et générateur d'identifiants.
 * @returns Le tracé.
 * @throws {@link ShapeError} `DUPLICATE_ID` si le générateur produit deux fois le même
 * identifiant.
 * @example
 * ```ts
 * const triangle = createPolylinePath([vec2(0, 0), vec2(30, 0), vec2(0, 20)]);
 * const polyline = createPolylinePath([vec2(0, 0), vec2(5, 5)], { closed: false });
 * ```
 * @since 0.1.0
 */
export function createPolylinePath(
  points: readonly IVec2[],
  options: ICreatePolylinePathOptions = {},
): IPath {
  const createId = idGeneratorOf(options);
  return createPath(
    points.map((point) => createAnchor(point, { id: createId() })),
    options.closed ?? true,
  );
}
