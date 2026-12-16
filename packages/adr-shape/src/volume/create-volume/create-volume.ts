import { assertArgument, assertPositive, itemAt } from "../../assert";
import { EShapeErrorCode, ShapeError } from "../../errors";
import type { ILineSegment } from "../../transform";
import type { IEdgeTreatment, IExtrusionVolume, ILoftSection, ILoftVolume } from "../part-volume";
import { ESectionInterpolation } from "../section-interpolation";
import { EVolumeKind } from "../volume-kind";

/**
 * Crée le volume d'une plaque d'épaisseur constante.
 *
 * @param thickness - Épaisseur (mm), strictement positive.
 * @param edges - Traitements de bord (aucun par défaut).
 * @param offset - Décalage du plan médian selon z (mm, 0 par défaut).
 * @returns Le volume.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si l'épaisseur n'est pas strictement positive
 * ou si le décalage n'est pas fini ; `DUPLICATE_ID` si deux traitements ont le même
 * identifiant.
 * @example
 * ```ts
 * const body = createExtrusion(45, [
 *   { id: "round", faces: EEdgeFace.BOTH, profile: { kind: EEdgeProfileKind.ROUNDED, radius: 6 } },
 * ]);
 * ```
 * @since 0.1.0
 */
export function createExtrusion(
  thickness: number,
  edges: readonly IEdgeTreatment[] = [],
  offset = 0,
): IExtrusionVolume {
  assertPositive(thickness, "thickness");
  assertArgument(Number.isFinite(offset), "offset", offset, "un nombre fini");
  const ids = new Set<string>();
  for (const { id } of edges) {
    if (ids.has(id)) {
      throw new ShapeError(EShapeErrorCode.DUPLICATE_ID, `Traitement de bord « ${id} » répété.`, {
        id,
      });
    }
    ids.add(id);
  }
  return {
    kind: EVolumeKind.EXTRUSION,
    thickness,
    ...(offset === 0 ? {} : { offset }),
    edges,
  };
}

/**
 * Crée un loft : sections interpolées le long d'un axe, ajustées au contour de la pièce.
 *
 * @param axis - Axe dans le repère de la pièce (mm), de longueur non nulle.
 * @param sections - Sections, au moins deux, de positions strictement croissantes dans [0, 1].
 * @param interpolation - Interpolation entre sections (défaut `SMOOTH`).
 * @param offset - Décalage selon z (mm, 0 par défaut).
 * @returns Le volume.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si l'axe est de longueur nulle, s'il y a moins
 * de deux sections, si leurs positions ne sont pas strictement croissantes dans [0, 1], si une
 * section n'est pas fermée ou si le décalage n'est pas fini.
 * @example
 * ```ts
 * const handle = createLoft({ from: vec2(0, 0), to: vec2(110, 0) }, [
 *   { position: 0, path: octagon(18, 20) },
 *   { position: 1, path: octagon(21, 25) },
 * ]);
 * ```
 * @since 0.1.0
 */
export function createLoft(
  axis: ILineSegment,
  sections: readonly ILoftSection[],
  interpolation: ESectionInterpolation = ESectionInterpolation.SMOOTH,
  offset = 0,
): ILoftVolume {
  const length = Math.hypot(axis.to.x - axis.from.x, axis.to.y - axis.from.y);
  assertPositive(length, "axis");
  assertArgument(sections.length >= 2, "sections", sections.length, "au moins deux sections");
  const positions = sections.map(({ position }) => position);
  const increasing = positions.every(
    (position, index) =>
      position >= 0 && position <= 1 && (index === 0 || position > itemAt(positions, index - 1)),
  );
  assertArgument(
    increasing,
    "sections",
    positions.join(", "),
    "des positions croissantes dans [0, 1]",
  );
  assertArgument(
    sections.every(({ path }) => path.closed),
    "sections",
    "tracé ouvert",
    "des tracés fermés",
  );
  assertArgument(Number.isFinite(offset), "offset", offset, "un nombre fini");
  return {
    kind: EVolumeKind.LOFT,
    axis,
    sections,
    interpolation,
    ...(offset === 0 ? {} : { offset }),
  };
}
