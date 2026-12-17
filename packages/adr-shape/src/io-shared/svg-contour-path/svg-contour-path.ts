import { itemAt } from "../../assert";
import { pathSegments, type IAnchor, type IPath } from "../../path";
import { vec2Equals, type IVec2 } from "../../vector";
import { formatSvgNumber } from "../svg-format";

/** Passage du repère du document (mm, y vers le haut) à celui du SVG (mm, y vers le bas). */
type ToSvg = (point: IVec2) => IVec2;

/**
 * Commande SVG d'un segment : `L` s'il est droit, `A` s'il porte une origine d'arc, `C`
 * sinon.
 *
 * @param anchor - Ancre de départ du segment.
 * @param segment - Points de contrôle du segment (repère du document).
 * @param toSvg - Passage au repère du SVG.
 * @param format - Écriture d'un nombre.
 * @returns La commande.
 */
function segmentCommand(
  anchor: IAnchor,
  segment: readonly [IVec2, IVec2, IVec2, IVec2],
  toSvg: ToSvg,
  format: (value: number) => string,
): string {
  const point = (p: IVec2) => {
    const { x, y } = toSvg(p);
    return `${format(x)} ${format(y)}`;
  };
  const [p0, p1, p2, p3] = segment;
  if (anchor.arc) {
    const { radius, sweepAngle } = anchor.arc;
    // Le retournement de l'axe y inverse le sens : un balayage trigonométrique (positif)
    // devient un balayage de drapeau 0 dans le repère du SVG.
    const large = Math.abs(sweepAngle) > Math.PI ? 1 : 0;
    const sweep = sweepAngle > 0 ? 0 : 1;
    return `A ${format(radius)} ${format(radius)} 0 ${String(large)} ${String(sweep)} ${point(p3)}`;
  }
  if (vec2Equals(p0, p1, 0) && vec2Equals(p2, p3, 0)) return `L ${point(p3)}`;
  return `C ${point(p1)} ${point(p2)} ${point(p3)}`;
}

/**
 * Données d'un tracé fermé (`M … Z`).
 *
 * @param path - Tracé, repère du document.
 * @param toSvg - Passage au repère du SVG.
 * @param decimals - Décimales.
 * @returns Les données du tracé.
 * @internal
 */
export function svgContourPathData(path: IPath, toSvg: ToSvg, decimals: number): string {
  const format = (value: number) => formatSvgNumber(value, decimals);
  const commands = pathSegments(path).map((segment, index) =>
    segmentCommand(
      itemAt(path.anchors, index),
      [segment.p0, segment.p1, segment.p2, segment.p3],
      toSvg,
      format,
    ),
  );
  const start = toSvg(itemAt(path.anchors, 0).position);
  const move = `M ${format(start.x)} ${format(start.y)}`;
  // Les tracés d'un contour sont toujours fermés.
  return [move, ...commands, "Z"].join(" ");
}
