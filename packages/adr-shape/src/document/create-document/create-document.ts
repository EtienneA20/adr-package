import { EShapeErrorCode, ShapeError } from "../../errors";
import type { IMaterial } from "../../material";
import { ELengthUnit } from "../../units";
import { dimensionPartIds, type Dimension } from "../dimension-model";
import { DEFAULT_GRID, type IGridSettings } from "../grid-settings";
import type { IPart } from "../part";
import { assertPlacements } from "../placement-issues";
import type { IReferenceImage } from "../reference-image";
import { SCHEMA_VERSION, type IShapeDocument } from "../shape-document";

/**
 * Options de `createDocument`.
 *
 * @example
 * ```ts
 * const options: ICreateDocumentOptions = { parts: [blade, handle], displayUnit: ELengthUnit.INCH };
 * ```
 * @since 0.1.0
 */
export interface ICreateDocumentOptions {
  /** Pièces, dans l'ordre de dessin (défaut : aucune). */
  readonly parts?: readonly IPart[];
  /** Unité d'affichage préférée (défaut : millimètre). */
  readonly displayUnit?: ELengthUnit;
  /** Grille (défaut `DEFAULT_GRID`). */
  readonly grid?: IGridSettings;
  /** Cotes (défaut : aucune). */
  readonly dimensions?: readonly Dimension[];
  /** Calques de référence (défaut : aucun). */
  readonly references?: readonly IReferenceImage[];
  /** Matériaux (défaut : aucun). */
  readonly materials?: readonly IMaterial[];
  /** Métadonnées (défaut : aucune). */
  readonly metadata?: Readonly<Record<string, unknown>>;
}

/**
 * Vérifie que des identifiants sont uniques.
 *
 * @param ids - Identifiants.
 * @param label - Nature des éléments, pour le message (« de pièce »…).
 * @throws {@link ShapeError} `DUPLICATE_ID` au premier identifiant répété.
 */
function assertUniqueIds(ids: readonly string[], label: string): void {
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) {
      throw new ShapeError(
        EShapeErrorCode.DUPLICATE_ID,
        `L'identifiant ${label} « ${id} » est utilisé plusieurs fois.`,
        { id },
      );
    }
    seen.add(id);
  }
}

/**
 * Vérifie que chaque cote vise des pièces du document.
 *
 * @param dimensions - Cotes.
 * @param parts - Pièces.
 * @throws {@link ShapeError} `PART_NOT_FOUND` à la première pièce absente.
 */
function assertDimensionParts(dimensions: readonly Dimension[], parts: readonly IPart[]): void {
  const partIds = new Set(parts.map((part) => part.id));
  for (const dimension of dimensions) {
    const missing = dimensionPartIds(dimension).find((partId) => !partIds.has(partId));
    if (missing !== undefined) {
      throw new ShapeError(
        EShapeErrorCode.PART_NOT_FOUND,
        `La cote « ${dimension.id} » vise la pièce « ${missing} », absente du document.`,
        { dimensionId: dimension.id, partId: missing },
      );
    }
  }
}

/**
 * Crée un document et vérifie sa cohérence : identifiants uniques (pièces, cotes, calques),
 * placements ancrés sur des pièces et des points nommés existants, sans cycle (décision
 * D-018), cotes sur des pièces existantes. La géométrie n'est pas validée ici, ni les ancres
 * et repères visés par les cotes (voir `validateDocument`).
 *
 * @param options - Pièces, unité d'affichage, grille, cotes, calques, matériaux et métadonnées.
 * @returns Le document.
 * @throws {@link ShapeError} `DUPLICATE_ID` si deux pièces, deux cotes, deux calques ou deux
 * matériaux ont le même identifiant ; `INVALID_PLACEMENT` si une pièce est ancrée sur une pièce
 * absente ou dans un cycle ; `NAMED_POINT_NOT_FOUND` si un ancrage utilise un point nommé
 * absent ; `PART_NOT_FOUND` si une cote vise une pièce absente.
 * @example
 * ```ts
 * const document = createDocument({ parts: [blade, handle] });
 * ```
 * @since 0.1.0
 */
export function createDocument(options: ICreateDocumentOptions = {}): IShapeDocument {
  const parts = options.parts ?? [];
  const dimensions = options.dimensions ?? [];
  const references = options.references ?? [];
  const materials = options.materials ?? [];
  assertUniqueIds(
    parts.map((part) => part.id),
    "de pièce",
  );
  assertUniqueIds(
    dimensions.map((dimension) => dimension.id),
    "de cote",
  );
  assertUniqueIds(
    references.map((reference) => reference.id),
    "de calque",
  );
  assertUniqueIds(
    materials.map((material) => material.id),
    "de matériau",
  );
  assertPlacements(parts);
  assertDimensionParts(dimensions, parts);
  return {
    schemaVersion: SCHEMA_VERSION,
    displayUnit: options.displayUnit ?? ELengthUnit.MILLIMETER,
    parts,
    grid: options.grid ?? DEFAULT_GRID,
    dimensions,
    references,
    materials,
    metadata: options.metadata ?? {},
  };
}
