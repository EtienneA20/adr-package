import { itemAt } from "../../assert";
import { bezierBounds, type IBounds } from "../../measure";
import { pathSegments, type IArcOrigin, type IContour } from "../../path";

/**
 * Réunit deux boîtes englobantes.
 *
 * @param a - Première boîte, ou `undefined`.
 * @param b - Seconde boîte.
 * @returns La plus petite boîte qui contient les deux.
 * @internal
 */
export function unionBounds(a: IBounds | undefined, b: IBounds): IBounds {
  return a
    ? {
        minX: Math.min(a.minX, b.minX),
        minY: Math.min(a.minY, b.minY),
        maxX: Math.max(a.maxX, b.maxX),
        maxY: Math.max(a.maxY, b.maxY),
      }
    : b;
}

/**
 * Boîte englobante exacte d'un arc de cercle : ses extrémités et les points cardinaux
 * (multiples de 90°) que balaie l'arc. La boîte de la cubique qui l'approche déborderait
 * d'environ 0,03 % du rayon, visible sur la taille d'un fichier 1:1.
 *
 * @param arc - Origine d'arc.
 * @returns La boîte.
 */
function arcBounds(arc: IArcOrigin): IBounds {
  const { center, radius, startAngle, sweepAngle } = arc;
  const low = Math.min(startAngle, startAngle + sweepAngle);
  const high = Math.max(startAngle, startAngle + sweepAngle);
  const angles = [low, high];
  for (let k = Math.ceil(low / (Math.PI / 2)); (k * Math.PI) / 2 < high; k += 1) {
    angles.push((k * Math.PI) / 2);
  }
  const xs = angles.map((angle) => center.x + radius * Math.cos(angle));
  const ys = angles.map((angle) => center.y + radius * Math.sin(angle));
  return {
    minX: Math.min(...xs),
    minY: Math.min(...ys),
    maxX: Math.max(...xs),
    maxY: Math.max(...ys),
  };
}

/**
 * Boîte englobante de contours (extérieurs seulement : les trous sont dedans), arcs
 * comptés exactement.
 *
 * @param contours - Contours, repère du document.
 * @returns La boîte, ou `undefined` sans contour.
 * @internal
 */
export function contoursBounds(contours: readonly IContour[]): IBounds | undefined {
  let bounds: IBounds | undefined;
  for (const { outer } of contours) {
    pathSegments(outer).forEach((segment, index) => {
      const { arc } = itemAt(outer.anchors, index);
      bounds = unionBounds(bounds, arc ? arcBounds(arc) : bezierBounds(segment));
    });
  }
  return bounds;
}
