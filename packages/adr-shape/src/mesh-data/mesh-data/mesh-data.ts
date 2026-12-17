import type { IDocumentIssue } from "../../document";
import type { PatternZone } from "../../material";
import type { IMatrix2D } from "../../transform";
import type { EMeshGroupKind } from "../mesh-group-kind";

/**
 * Point ou vecteur de l'espace (mm). Le plan de la pièce est le plan (x, y), l'épaisseur va
 * selon z.
 *
 * @example
 * ```ts
 * const up: IVec3 = { x: 0, y: 0, z: 1 };
 * ```
 * @since 0.1.0
 */
export interface IVec3 {
  /** Abscisse (mm). */
  readonly x: number;
  /** Ordonnée (mm). */
  readonly y: number;
  /** Cote (mm). */
  readonly z: number;
}

/**
 * Zone d'un maillage : une plage contiguë de `indices`, d'une seule nature.
 *
 * @example
 * ```ts
 * const triangles = group.count / 3;
 * ```
 * @since 0.1.0
 */
export interface IMeshGroup {
  /** Nature de la zone. */
  readonly kind: EMeshGroupKind;
  /** Premier indice de la zone dans `indices`. */
  readonly start: number;
  /** Nombre d'indices (multiple de 3). */
  readonly count: number;
  /** Traitement de bord de la zone (`PROFILE`). */
  readonly treatmentId?: string;
  /** Motif de surface de la zone (`PATTERN`), identifiant dans l'apparence de la pièce. */
  readonly patternId?: string;
  /**
   * Zone recouverte par le motif (`PATTERN`) : son matériau sert sous la carte de normales du
   * motif, sauf si le motif a le sien.
   */
  readonly coveredZone?: PatternZone;
  /** Pièce de la zone, dans un maillage fusionné (`mergeDocumentMesh`). */
  readonly partId?: string;
}

/**
 * Maillage indexé en tableaux typés, transférables d'un Web Worker sans copie. Les triangles
 * sont orientés dans le sens trigonométrique vus de l'extérieur ; un sommet est dupliqué là où
 * la normale ou les coordonnées de texture changent (arêtes vives, couture).
 *
 * @example
 * ```ts
 * const triangleCount = mesh.indices.length / 3;
 * ```
 * @since 0.1.0
 */
export interface IMeshData {
  /** Positions x, y, z (mm), trois valeurs par sommet. */
  readonly positions: Float32Array;
  /** Normales unitaires vers l'extérieur, trois valeurs par sommet. */
  readonly normals: Float32Array;
  /**
   * Coordonnées de texture en mm, deux valeurs par sommet : (x, y) sur les faces, (abscisse
   * curviligne, z) sur les flancs, (abscisse curviligne, position sur l'axe) sur un loft. Une
   * texture garde ainsi son échelle réelle.
   */
  readonly uvs: Float32Array;
  /** Indices des sommets, trois par triangle. */
  readonly indices: Uint32Array;
  /** Zones, contiguës, qui couvrent tous les indices. */
  readonly groups: readonly IMeshGroup[];
}

/**
 * Maillage d'une pièce, dans son repère local, avec son placement dans le document.
 *
 * @example
 * ```ts
 * const world = transformMesh(partMesh.mesh, partMesh.matrix);
 * ```
 * @since 0.1.0
 */
export interface IPartMesh {
  /** Identifiant de la pièce. */
  readonly partId: string;
  /** Maillage, repère local de la pièce. */
  readonly mesh: IMeshData;
  /** Matrice locale → document (placement résolu). */
  readonly matrix: IMatrix2D;
}

/**
 * Maillage d'un document : une entrée par pièce maillée, et les problèmes des pièces écartées.
 *
 * @example
 * ```ts
 * const { parts, issues } = meshDocument(document);
 * ```
 * @since 0.1.0
 */
export interface IDocumentMesh {
  /** Pièces maillées, dans l'ordre du document. */
  readonly parts: readonly IPartMesh[];
  /** Problèmes bloquants des pièces non maillées (contour ou volume invalide). */
  readonly issues: readonly IDocumentIssue[];
}
