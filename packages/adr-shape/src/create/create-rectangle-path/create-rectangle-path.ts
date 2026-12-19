import { assertFinite, assertPositive, itemAt } from "../../assert";
import { EShapeErrorCode, ShapeError } from "../../errors";
import { idGeneratorOf } from "../../id";
import { EAnchorKind, type IAnchor, type IPath } from "../../path";
import { EPSILON } from "../../units";
import { type IVec2, vec2Distance } from "../../vector";
import { arcAnchors } from "../arc-anchors";
import type { ICreateArcPathOptions } from "../create-arc-path";
import { createPath } from "../create-path";
import { createPolylinePath } from "../create-polyline-path";

/**
 * Options de {@link createRectanglePath}.
 *
 * @example
 * ```ts
 * const options: ICreateRectanglePathOptions = { cornerRadius: 3 };
 * ```
 * @since 0.1.0
 */
export interface ICreateRectanglePathOptions extends ICreateArcPathOptions {
  /** Rayon des coins arrondis, en mm (défaut 0 : coins vifs), au plus la moitié du petit côté. */
  readonly cornerRadius?: number;
}

/**
 * Vérifie le rayon des coins.
 *
 * @param radius - Rayon demandé.
 * @param width - Largeur.
 * @param height - Hauteur.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si le rayon est négatif, non fini ou dépasse
 * la moitié du petit côté.
 */
function assertCornerRadius(radius: number, width: number, height: number): void {
  const max = Math.min(width, height) / 2;
  if (!(radius >= 0 && radius <= max)) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_ARGUMENT,
      `Le rayon des coins doit être compris entre 0 et ${String(max)} mm (reçu : ${String(radius)}).`,
      { cornerRadius: radius, max },
    );
  }
}

/**
 * Enchaîne les arcs des quatre coins. Deux extrémités qui se touchent (côté réduit à zéro
 * quand le rayon vaut la moitié du côté) sont fusionnées en une seule ancre.
 *
 * @param corners - Ancres de chaque arc de coin, dans l'ordre de parcours.
 * @returns Les ancres du contour.
 */
function joinCorners(corners: readonly IAnchor[][]): IAnchor[] {
  const anchors: IAnchor[] = [];
  for (const arc of corners) {
    const previous = anchors.at(-1);
    const first = itemAt(arc, 0);
    if (previous && vec2Distance(previous.position, first.position) < EPSILON) {
      anchors[anchors.length - 1] = {
        ...first,
        handleIn: previous.handleIn,
        kind: EAnchorKind.SMOOTH,
      };
      anchors.push(...arc.slice(1));
    } else {
      anchors.push(...arc);
    }
  }
  const last = itemAt(anchors, -1);
  const head = itemAt(anchors, 0);
  if (vec2Distance(last.position, head.position) < EPSILON) {
    anchors.pop();
    anchors[0] = { ...head, handleIn: last.handleIn, kind: EAnchorKind.SMOOTH };
  }
  return anchors;
}

/**
 * Crée un rectangle aligné sur les axes, parcouru dans le sens trigonométrique depuis le
 * coin inférieur gauche. Les coins arrondis sont de vrais arcs (origine d'arc sur leurs
 * segments).
 *
 * @param origin - Coin inférieur gauche (mm, repère y vers le haut).
 * @param width - Largeur (mm).
 * @param height - Hauteur (mm).
 * @param options - Rayon des coins, tolérance des arcs et générateur d'identifiants.
 * @returns Le tracé fermé.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si une dimension n'est pas strictement
 * positive, si l'origine n'est pas finie, ou si le rayon dépasse la moitié du petit côté.
 * @example
 * ```ts
 * const plate = createRectanglePath(vec2(0, 0), 100, 50, { cornerRadius: 5 });
 * ```
 * @since 0.1.0
 */
export function createRectanglePath(
  origin: IVec2,
  width: number,
  height: number,
  options: ICreateRectanglePathOptions = {},
): IPath {
  assertFinite(origin.x, "origin.x");
  assertFinite(origin.y, "origin.y");
  assertPositive(width, "width");
  assertPositive(height, "height");
  const radius = options.cornerRadius ?? 0;
  assertCornerRadius(radius, width, height);
  const { x, y } = origin;
  const createId = idGeneratorOf(options);
  if (radius === 0) {
    const corners = [
      origin,
      { x: x + width, y },
      { x: x + width, y: y + height },
      { x, y: y + height },
    ];
    return createPolylinePath(corners, { createId });
  }
  const centers: readonly [IVec2, number][] = [
    [{ x: x + width - radius, y: y + radius }, -Math.PI / 2],
    [{ x: x + width - radius, y: y + height - radius }, 0],
    [{ x: x + radius, y: y + height - radius }, Math.PI / 2],
    [{ x: x + radius, y: y + radius }, Math.PI],
  ];
  const corners = centers.map(([center, startAngle]) =>
    arcAnchors(
      { center, radius, startAngle, sweepAngle: Math.PI / 2 },
      { tolerance: options.tolerance, createId, endKind: EAnchorKind.SMOOTH },
    ),
  );
  return createPath(joinCorners(corners), true);
}
