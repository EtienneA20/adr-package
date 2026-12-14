import { createArcPath } from "../../create";
import { transformPath } from "../../edit";
import type { IAnchor } from "../../path";
import {
  multiplyMatrices,
  rotationMatrix,
  scalingMatrix,
  translationMatrix,
} from "../../transform";
import { vec2, type IVec2 } from "../../vector";

/** Arc SVG en paramétrage par les extrémités (commande `A`). */
interface ISvgArc {
  readonly rx: number;
  readonly ry: number;
  /** Rotation de l'axe x de l'ellipse (radians). */
  readonly rotation: number;
  readonly largeArc: boolean;
  readonly sweep: boolean;
  readonly to: IVec2;
}

/** Ellipse en paramétrage par le centre. */
interface ICenterArc {
  readonly center: IVec2;
  readonly rx: number;
  readonly ry: number;
  readonly startAngle: number;
  readonly sweepAngle: number;
}

/**
 * Passe du paramétrage par les extrémités au paramétrage par le centre (SVG 1.1, § F.6.5),
 * rayons agrandis s'ils ne suffisent pas à relier les extrémités (§ F.6.6).
 *
 * @param from - Départ.
 * @param arc - Arc SVG, rayons strictement positifs, arrivée distincte du départ.
 * @returns Centre, rayons et angles, dans le repère tourné de l'ellipse.
 */
function centerParameterization(from: IVec2, arc: ISvgArc): ICenterArc {
  const cos = Math.cos(arc.rotation);
  const sin = Math.sin(arc.rotation);
  const dx = (from.x - arc.to.x) / 2;
  const dy = (from.y - arc.to.y) / 2;
  const x1 = cos * dx + sin * dy;
  const y1 = -sin * dx + cos * dy;
  const lambda = Math.sqrt((x1 * x1) / (arc.rx * arc.rx) + (y1 * y1) / (arc.ry * arc.ry));
  const rx = arc.rx * Math.max(1, lambda);
  const ry = arc.ry * Math.max(1, lambda);
  const numerator = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1;
  const denominator = rx * rx * y1 * y1 + ry * ry * x1 * x1;
  const sign = arc.largeArc === arc.sweep ? -1 : 1;
  const coefficient = sign * Math.sqrt(Math.max(0, numerator / denominator));
  const cx1 = (coefficient * rx * y1) / ry;
  const cy1 = (-coefficient * ry * x1) / rx;
  const ux = (x1 - cx1) / rx;
  const uy = (y1 - cy1) / ry;
  const vx = (-x1 - cx1) / rx;
  const vy = (-y1 - cy1) / ry;
  let sweepAngle = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  if (arc.sweep && sweepAngle < 0) sweepAngle += 2 * Math.PI;
  if (!arc.sweep && sweepAngle > 0) sweepAngle -= 2 * Math.PI;
  return {
    center: vec2(
      cos * cx1 - sin * cy1 + (from.x + arc.to.x) / 2,
      sin * cx1 + cos * cy1 + (from.y + arc.to.y) / 2,
    ),
    rx,
    ry,
    startAngle: Math.atan2(uy, ux),
    sweepAngle,
  };
}

/**
 * Ancres d'un arc SVG, de `from` à `arc.to`.
 *
 * L'arc est découpé sur le cercle unité par `arcAnchors` (cubiques au rayon près), puis
 * porté sur l'ellipse par une affinité : l'image d'une bonne approximation du cercle est une
 * bonne approximation de l'ellipse. Un arc circulaire (`rx = ry`) garde ses origines d'arc,
 * puisque l'affinité est alors une similitude ; une ellipse n'en a pas.
 *
 * @param from - Départ (point courant).
 * @param arc - Arc SVG, rayons strictement positifs, arrivée distincte du départ.
 * @param tolerance - Écart maximal (unités utilisateur).
 * @returns Les ancres, extrémités exactement en `from` et `arc.to` (identifiants provisoires).
 * @internal
 */
export function svgArcAnchors(from: IVec2, arc: ISvgArc, tolerance: number): IAnchor[] {
  const { center, rx, ry, startAngle, sweepAngle } = centerParameterization(from, arc);
  let count = 0;
  const unit = createArcPath(
    { center: vec2(0, 0), radius: 1, startAngle, sweepAngle },
    { tolerance: tolerance / Math.max(rx, ry), createId: () => String((count += 1)) },
  );
  const placement = multiplyMatrices(
    translationMatrix(center.x, center.y),
    multiplyMatrices(rotationMatrix(arc.rotation), scalingMatrix(rx, ry)),
  );
  const anchors = transformPath(unit, placement).anchors;
  const last = anchors.length - 1;
  return anchors.map((anchor, index) => {
    if (index === 0) return { ...anchor, position: from };
    return index === last ? { ...anchor, position: arc.to } : anchor;
  });
}
