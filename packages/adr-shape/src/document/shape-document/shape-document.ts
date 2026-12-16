import type { IMaterial } from "../../material";
import type { ELengthUnit } from "../../units";
import type { Dimension } from "../dimension-model";
import type { IGridSettings } from "../grid-settings";
import type { IPart } from "../part";
import type { IReferenceImage } from "../reference-image";

/**
 * Version du schéma des documents produits par cette version de la bibliothèque. Figée à 1
 * jusqu'à la première publication (décision D-020) ; `/schema` migre les versions antérieures.
 *
 * @example
 * ```ts
 * if (document.schemaVersion !== SCHEMA_VERSION) document = parseShapeDocument(raw);
 * ```
 * @since 0.1.0
 */
export const SCHEMA_VERSION = 1;

/**
 * Document : ensemble de pièces placées (l'assemblage), unité d'affichage préférée, grille,
 * cotes, calques de référence et métadonnées libres. Sérialisable en JSON
 * (`serializeDocument`), relu et validé par `parseShapeDocument` (`/schema`). Immuable : chaque modification produit un nouveau
 * document (voir `applyCommand`).
 *
 * @example
 * ```ts
 * const document = createDocument({ parts: [plate], displayUnit: ELengthUnit.MILLIMETER });
 * ```
 * @since 0.1.0
 */
export interface IShapeDocument {
  /** Version du schéma (`SCHEMA_VERSION`). */
  readonly schemaVersion: typeof SCHEMA_VERSION;
  /** Unité d'affichage préférée ; les valeurs restent stockées en mm. */
  readonly displayUnit: ELengthUnit;
  /** Pièces, dans l'ordre de dessin (la dernière au-dessus). */
  readonly parts: readonly IPart[];
  /** Grille. */
  readonly grid: IGridSettings;
  /** Cotes, dans l'ordre d'affichage. */
  readonly dimensions: readonly Dimension[];
  /** Calques de référence, du dessous vers le dessus (tous sous les pièces). */
  readonly references: readonly IReferenceImage[];
  /** Matériaux utilisés par les pièces, d'identifiants uniques (copies : le document reste autonome). */
  readonly materials: readonly IMaterial[];
  /** Métadonnées de l'application (valeurs JSON uniquement). */
  readonly metadata: Readonly<Record<string, unknown>>;
}
