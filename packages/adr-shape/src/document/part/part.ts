import type { IPartAppearance } from "../../material";
import type { IContour, IEdgeRange, INamedPoint } from "../../path";
import type { PartVolume } from "../../volume";
import type { Placement } from "../placement";

/**
 * Pièce du document : un contour en coordonnées locales, ses repères (points nommés et plages
 * de bord, aux noms uniques dans la pièce), son placement et des métadonnées libres.
 *
 * Les repères vivent dans la pièce et non dans le contour, qui reste purement géométrique :
 * ils désignent des ancres du contour par leur identifiant.
 *
 * @example
 * ```ts
 * const plate = createPart(createContour(createRectanglePath(vec2(0, 0), 120, 80)), {
 *   name: "Plaque",
 * });
 * ```
 * @since 0.1.0
 */
export interface IPart {
  /** Identifiant unique dans le document. */
  readonly id: string;
  /** Nom affiché. */
  readonly name: string;
  /** Contour, dans le repère local de la pièce (mm). */
  readonly contour: IContour;
  /** Points nommés (assemblage, cotes), aux noms uniques dans la pièce. */
  readonly namedPoints: readonly INamedPoint[];
  /** Plages de bord nommées, aux noms uniques dans la pièce. */
  readonly edgeRanges: readonly IEdgeRange[];
  /** Placement dans le document. */
  readonly placement: Placement;
  /**
   * Pièce verrouillée : l'éditeur ne la sélectionne ni ne la modifie au pointeur ou au clavier
   * (les commandes restent applicables, pour annuler ou rejouer un journal).
   */
  readonly locked: boolean;
  /** Métadonnées de l'application (valeurs JSON uniquement). */
  readonly metadata: Readonly<Record<string, unknown>>;
  /** Volume (épaisseur, profils de bord, loft) ; absent : la pièce reste plane. */
  readonly volume?: PartVolume;
  /** Apparence (matériaux, motifs de surface) ; absente : matériaux d'aperçu. */
  readonly appearance?: IPartAppearance;
}
