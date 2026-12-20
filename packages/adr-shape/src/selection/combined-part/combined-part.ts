import { EShapeCommandType, type ShapeCommand } from "../../command";
import type { Dimension, IPart, PointRef } from "../../document";
import type { IPartAppearance } from "../../material";
import { closestPoint } from "../../measure";
import { findPathOfAnchor, type IContour, type IPathLocation, samplePath } from "../../path";
import { EVolumeKind, type PartVolume } from "../../volume";

/** Distance (mm) sous laquelle un repère est encore sur le nouveau contour. */
const MARK_TOLERANCE = 0.005;

/** Report d'une position, ou `undefined` si son bord a disparu. */
type Remap = (location: IPathLocation) => IPathLocation | undefined;

/**
 * Report des positions d'un contour sur un autre : le point le plus proche, s'il n'a pas bougé.
 *
 * @param before - Contour d'origine.
 * @param after - Contour obtenu.
 * @returns Le report.
 */
function remapTo(before: IContour, after: IContour): Remap {
  return (location) => {
    const path = findPathOfAnchor(before, location.anchorId);
    if (!path) return undefined;
    const { point } = samplePath(path, location);
    return [after.outer, ...after.holes]
      .map((candidate) => closestPoint(candidate, point))
      .find(({ distance }) => distance <= MARK_TOLERANCE)?.location;
  };
}

/**
 * Volume et apparence sans les traitements et motifs dont toutes les plages de bord ont disparu.
 *
 * @param part - Pièce d'origine.
 * @param names - Plages gardées.
 * @returns Les champs facultatifs de la pièce.
 */
function keptFinish(
  { volume, appearance }: IPart,
  names: ReadonlySet<string>,
): { readonly volume?: PartVolume; readonly appearance?: IPartAppearance } {
  const keep = <T extends { readonly edgeRanges?: readonly string[] }>(items: readonly T[]): T[] =>
    items.flatMap((item) => {
      if (!item.edgeRanges) return [item];
      const edgeRanges = item.edgeRanges.filter((name) => names.has(name));
      return edgeRanges.length > 0 ? [{ ...item, edgeRanges }] : [];
    });
  const kept =
    volume?.kind === EVolumeKind.EXTRUSION ? { ...volume, edges: keep(volume.edges) } : volume;
  return {
    ...(kept && { volume: kept }),
    ...(appearance && { appearance: { ...appearance, patterns: keep(appearance.patterns) } }),
  };
}

/**
 * Pièce de base avec un contour obtenu : les repères dont le bord existe encore suivent.
 *
 * @param part - Pièce de base.
 * @param contour - Nouveau contour.
 * @returns La pièce.
 * @internal
 */
export function withCombined(part: IPart, contour: IContour): IPart {
  const remap = remapTo(part.contour, contour);
  const namedPoints = part.namedPoints.flatMap((point) => {
    const location = remap(point.location);
    return location ? [{ ...point, location }] : [];
  });
  const edgeRanges = part.edgeRanges.flatMap((range) => {
    const [start, end] = [remap(range.start), remap(range.end)];
    // Fermer une encoche peut séparer les deux bouts : l'un sur l'extérieur, l'autre sur un trou.
    const path = start && findPathOfAnchor(contour, start.anchorId);
    const isWhole = path?.anchors.some(({ id }) => id === end?.anchorId) === true;
    return start && end && isWhole ? [{ ...range, start, end }] : [];
  });
  const finish = keptFinish(part, new Set(edgeRanges.map(({ name }) => name)));
  return { ...part, contour, namedPoints, edgeRanges, ...finish };
}

/**
 * Commandes qui reportent les cotes de la pièce de base, ou retirent celles dont le bord ou la
 * plage a disparu.
 *
 * @param dimensions - Cotes qui visent cette pièce.
 * @param before - Pièce de base d'origine.
 * @param after - Pièce obtenue.
 * @returns Les commandes.
 * @internal
 */
export function dimensionCommands(
  dimensions: readonly Dimension[],
  before: IPart,
  after: IPart,
): ShapeCommand[] {
  const remap = remapTo(before.contour, after.contour);
  const points = new Set(after.namedPoints.map(({ name }) => name));
  const ranges = new Set(after.edgeRanges.map(({ name }) => name));
  const moveRef = (ref: PointRef): PointRef | undefined => {
    if (ref.partId !== before.id) return ref;
    if ("namedPoint" in ref) return points.has(ref.namedPoint) ? ref : undefined;
    const location = remap(ref.location);
    return location && { ...ref, location };
  };
  const move = (dimension: Dimension): Dimension | undefined => {
    if ("from" in dimension) {
      const [from, to] = [moveRef(dimension.from), moveRef(dimension.to)];
      return from && to && { ...dimension, from, to };
    }
    if ("at" in dimension) {
      const at = moveRef(dimension.at);
      return at && { ...dimension, at };
    }
    return "edgeRange" in dimension && !ranges.has(dimension.edgeRange) ? undefined : dimension;
  };
  return dimensions.map((dimension): ShapeCommand => {
    const moved = move(dimension);
    return moved
      ? { type: EShapeCommandType.SET_DIMENSION, dimension: moved }
      : { type: EShapeCommandType.REMOVE_DIMENSION, dimensionId: dimension.id };
  });
}
