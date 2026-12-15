import type { IPath } from "../../path";
import type { ILineSegment } from "../../transform";
import type { EEdgeFace } from "../edge-face";
import type { EdgeProfile } from "../edge-profile";
import type { ESectionInterpolation } from "../section-interpolation";
import type { EVolumeKind } from "../volume-kind";

/**
 * Traitement de bord : un profil appliqué sur une ou plusieurs plages de bord nommées de la
 * pièce (ou sur tout son pourtour), d'un côté ou des deux. L'épaisseur en un point dépend de
 * sa distance à ces plages ; quand plusieurs traitements se recouvrent, le plus profond
 * l'emporte.
 *
 * @example
 * ```ts
 * const grind: IEdgeTreatment = {
 *   id: "grind",
 *   edgeRanges: ["edge"],
 *   faces: EEdgeFace.BOTH,
 *   profile: { kind: EEdgeProfileKind.FLAT, width: 25, edgeThickness: 0.3 },
 * };
 * ```
 * @since 0.1.0
 */
export interface IEdgeTreatment {
  /** Identifiant, unique dans le volume. */
  readonly id: string;
  /** Noms des plages de bord de la pièce ; absent : tout le pourtour, trous compris. */
  readonly edgeRanges?: readonly string[];
  /** Faces touchées. */
  readonly faces: EEdgeFace;
  /** Profil appliqué. */
  readonly profile: EdgeProfile;
}

/**
 * Volume d'une plaque d'épaisseur constante, centrée sur le plan de la pièce (de
 * `offset - thickness / 2` à `offset + thickness / 2` selon z), bords éventuellement
 * travaillés.
 *
 * @example
 * ```ts
 * const plate: IExtrusionVolume = createExtrusion(6, [roundedEdges]);
 * ```
 * @since 0.1.0
 */
export interface IExtrusionVolume {
  /** Nature du volume. */
  readonly kind: typeof EVolumeKind.EXTRUSION;
  /** Épaisseur (mm). */
  readonly thickness: number;
  /** Décalage du plan médian selon z (mm, 0 par défaut) : superposer des pièces. */
  readonly offset?: number;
  /** Traitements de bord. */
  readonly edges: readonly IEdgeTreatment[];
}

/**
 * Section transversale d'un loft, dans le plan perpendiculaire à l'axe : x en travers de
 * l'axe (dans le plan de la pièce, vers la gauche de l'axe), y selon z. Seule sa forme compte :
 * sa largeur est ajustée à celle du contour de la pièce à cet endroit, sa hauteur est gardée.
 *
 * @example
 * ```ts
 * const section: ILoftSection = { position: 0, path: createRectanglePath(vec2(-9, -10), 18, 20) };
 * ```
 * @since 0.1.0
 */
export interface ILoftSection {
  /** Position le long de l'axe, de 0 (origine) à 1 (extrémité). */
  readonly position: number;
  /** Contour fermé de la section (mm). */
  readonly path: IPath;
}

/**
 * Volume interpolé entre des sections placées le long d'un axe, ajusté au contour de la
 * pièce : à chaque station, la section prend la largeur du contour mesurée perpendiculairement
 * à l'axe. Les trous de la pièce sont ignorés (pas d'opération booléenne).
 *
 * @example
 * ```ts
 * const handle: ILoftVolume = createLoft(axis, [start, end], ESectionInterpolation.SMOOTH);
 * ```
 * @since 0.1.0
 */
export interface ILoftVolume {
  /** Nature du volume. */
  readonly kind: typeof EVolumeKind.LOFT;
  /** Axe, dans le repère de la pièce (mm). */
  readonly axis: ILineSegment;
  /** Sections, au moins deux, de positions croissantes. */
  readonly sections: readonly ILoftSection[];
  /** Interpolation entre sections. */
  readonly interpolation: ESectionInterpolation;
  /** Décalage selon z (mm, 0 par défaut). */
  readonly offset?: number;
}

/**
 * Volume d'une pièce : plaque (`EXTRUSION`) ou loft (`LOFT`).
 *
 * @example
 * ```ts
 * const volume: PartVolume = createExtrusion(4);
 * ```
 * @since 0.1.0
 */
export type PartVolume = IExtrusionVolume | ILoftVolume;
