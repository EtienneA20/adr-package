import { itemAt } from "../../assert";
import { bezierSample, isBezierLinear } from "../../bezier";
import { EShapeErrorCode, ShapeError } from "../../errors";
import { EAnchorKind, type IAnchor, type IPath } from "../../path";
import { vec2Cross, vec2Distance, vec2Dot, type IVec2 } from "../../vector";
import { JOIN_TOLERANCE } from "../crossing-points";
import type { IRegionSegment } from "../region-segments";

/** Virage sous lequel deux segments droits sont alignés (radians). */
const ALIGNED_ANGLE = 1e-6;

/**
 * Angle du virage entre la fin d'un segment et le début d'un autre, de −π à π.
 *
 * @param from - Segment qui arrive.
 * @param to - Segment qui repart.
 * @returns L'angle, positif vers la gauche.
 */
function turnAngle(from: IRegionSegment, to: IRegionSegment): number {
  const heading = bezierSample(from.curve, 1).tangent;
  const direction = bezierSample(to.curve, 0).tangent;
  return Math.atan2(vec2Cross(heading, direction), vec2Dot(heading, direction));
}

/**
 * Enchaîne les segments gardés en boucles. Là où deux régions se touchent, on prend le virage
 * le plus à gauche : chaque boucle entoure une seule région, laissée à sa gauche.
 *
 * @param segments - Segments gardés.
 * @returns Les boucles.
 * @throws {@link ShapeError} `INVALID_PATH` si une boucle ne se referme pas.
 */
function linkSegments(segments: readonly IRegionSegment[]): IRegionSegment[][] {
  const unused = new Set(segments);
  const loops: IRegionSegment[][] = [];
  for (const first of segments) {
    if (!unused.has(first)) continue;
    const loop = [first];
    unused.delete(first);
    for (;;) {
      const last = itemAt(loop, -1);
      const [next] = [first, ...unused]
        .filter(({ from }) => vec2Distance(from.position, last.to.position) <= JOIN_TOLERANCE * 2)
        .sort((a, b) => turnAngle(last, b) - turnAngle(last, a));
      if (!next) {
        throw new ShapeError(
          EShapeErrorCode.INVALID_PATH,
          "Les formes se frôlent de trop près pour être combinées : déplacez légèrement l'une d'elles.",
        );
      }
      if (next === first) break;
      loop.push(next);
      unused.delete(next);
    }
    loops.push(loop);
  }
  return loops;
}

/** Poignée rentrée. */
const RETRACTED: IVec2 = { x: 0, y: 0 };

/**
 * Ancre qui joint deux segments d'une boucle : celle d'origine s'ils se suivaient déjà, un coin
 * sinon. Couper un segment droit laisse des poignées alignées sur lui : elles sont rentrées.
 *
 * @param before - Segment qui arrive.
 * @param after - Segment qui repart.
 * @returns L'ancre.
 */
function jointAnchor(before: IRegionSegment, after: IRegionSegment): IAnchor {
  const { from: anchor } = after;
  const follows = before.to === anchor;
  const isSmooth = anchor.kind === EAnchorKind.SMOOTH || anchor.kind === EAnchorKind.SYMMETRIC;
  if (follows && isSmooth) return anchor;
  const handleIn = isBezierLinear(before.curve) ? RETRACTED : before.to.handleIn;
  const handleOut = isBezierLinear(after.curve) ? RETRACTED : anchor.handleOut;
  const cutKind =
    handleIn === RETRACTED && handleOut === RETRACTED ? EAnchorKind.SHARP : EAnchorKind.CORNER;
  return { ...anchor, handleIn, handleOut, kind: follows ? anchor.kind : cutKind };
}

/**
 * Vrai si une ancre est posée au milieu d'une ligne droite (deux rectangles accolés, réunis).
 *
 * @param before - Segment qui arrive.
 * @param after - Segment qui repart.
 * @returns `true` si l'ancre ne change pas la forme.
 */
function isAligned(before: IRegionSegment, after: IRegionSegment): boolean {
  if (!isBezierLinear(before.curve) || !isBezierLinear(after.curve)) return false;
  return Math.abs(turnAngle(before, after)) < ALIGNED_ANGLE;
}

/**
 * Tracés fermés formés par les segments gardés d'une opération booléenne.
 *
 * @param segments - Segments gardés, matière à gauche.
 * @param createId - Générateur d'identifiants, pour une ancre présente deux fois.
 * @returns Les tracés, aux identifiants d'ancres tous différents.
 * @throws {@link ShapeError} `INVALID_PATH` si une boucle ne se referme pas (formes presque
 * confondues sans l'être).
 * @internal
 */
export function regionLoops(
  segments: readonly IRegionSegment[],
  createId: () => string,
): readonly IPath[] {
  const seen = new Set<string>();
  const unique = (anchor: IAnchor): IAnchor => {
    const id = seen.has(anchor.id) ? createId() : anchor.id;
    seen.add(id);
    return id === anchor.id ? anchor : { ...anchor, id };
  };
  return linkSegments(segments).map((loop) => {
    const anchors = loop.flatMap((segment, index) => {
      const before = itemAt(loop, index - 1);
      return isAligned(before, segment) ? [] : [unique(jointAnchor(before, segment))];
    });
    return { anchors, closed: true };
  });
}
