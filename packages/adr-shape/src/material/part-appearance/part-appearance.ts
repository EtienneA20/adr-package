import type { ISurfacePattern } from "../surface-pattern";
import type { ESurfaceZone } from "../surface-zone";

/**
 * Apparence d'une pièce : matériau de toute la pièce, remplacements par zone (flancs d'une autre
 * essence, profils polis…) et motifs de surface. Les matériaux sont désignés par leur
 * identifiant dans `IShapeDocument.materials` ; `partZoneMaterial` résout celui d'une zone.
 *
 * @example
 * ```ts
 * const appearance: IPartAppearance = {
 *   materialId: "noyer",
 *   zoneMaterials: { [ESurfaceZone.PROFILE]: "noyer-poli" },
 *   patterns: [],
 * };
 * ```
 * @since 0.1.0
 */
export interface IPartAppearance {
  /** Matériau de toute la pièce ; absent : matériaux d'aperçu. */
  readonly materialId?: string;
  /** Matériau de certaines zones, à la place de `materialId`. */
  readonly zoneMaterials: Readonly<Partial<Record<ESurfaceZone, string>>>;
  /** Motifs de surface, d'identifiants uniques. */
  readonly patterns: readonly ISurfacePattern[];
}
