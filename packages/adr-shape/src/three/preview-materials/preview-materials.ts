import { MeshStandardMaterial } from "three";

import { EMeshGroupKind } from "../../mesh-data";

/**
 * Couleurs des matériaux d'aperçu, une par nature de zone (couleurs CSS).
 *
 * @example
 * ```ts
 * const colors: Partial<IPreviewColors> = { profile: "#e0b070" };
 * ```
 * @since 0.1.0
 */
export interface IPreviewColors {
  /** Face haute. */
  readonly top: string;
  /** Face basse. */
  readonly bottom: string;
  /** Flancs, surface latérale d'un loft. */
  readonly side: string;
  /** Zones profilées par un traitement de bord. */
  readonly profile: string;
  /** Extrémités d'un loft. */
  readonly cap: string;
  /** Bandes couvertes par un motif de surface. */
  readonly pattern: string;
}

/** Couleurs par défaut : neutres chauds, profils plus clairs pour être repérés. */
const DEFAULT_PREVIEW_COLORS: IPreviewColors = {
  top: "#d6d2ca",
  bottom: "#bcb7ae",
  side: "#a39d93",
  profile: "#ece6da",
  cap: "#a39d93",
  pattern: "#c8c1b4",
};

/**
 * Crée les matériaux d'aperçu d'un maillage : un `MeshStandardMaterial` mat par nature de zone
 * (face haute, face basse, flancs, profils, extrémités, motifs), en attendant les matériaux réels de la
 * pièce.
 *
 * À utiliser pour un aperçu 3D ; libérer les matériaux (`dispose()`) quand ils ne servent plus.
 *
 * @param colors - Couleurs à remplacer.
 * @returns Les matériaux, par nature de zone.
 * @example
 * ```ts
 * const materials = createPreviewMaterials({ profile: "#e0b070" });
 * const object = new Mesh(geometry, mesh.groups.map(({ kind }) => materials[kind]));
 * ```
 * @since 0.1.0
 */
export function createPreviewMaterials(
  colors: Partial<IPreviewColors> = {},
): Record<EMeshGroupKind, MeshStandardMaterial> {
  const merged = { ...DEFAULT_PREVIEW_COLORS, ...colors };
  const material = (kind: EMeshGroupKind): MeshStandardMaterial =>
    new MeshStandardMaterial({ name: kind, color: merged[kind], roughness: 0.6, metalness: 0 });
  return {
    [EMeshGroupKind.TOP]: material(EMeshGroupKind.TOP),
    [EMeshGroupKind.BOTTOM]: material(EMeshGroupKind.BOTTOM),
    [EMeshGroupKind.SIDE]: material(EMeshGroupKind.SIDE),
    [EMeshGroupKind.PROFILE]: material(EMeshGroupKind.PROFILE),
    [EMeshGroupKind.CAP]: material(EMeshGroupKind.CAP),
    [EMeshGroupKind.PATTERN]: material(EMeshGroupKind.PATTERN),
  };
}
