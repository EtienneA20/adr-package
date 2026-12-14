import type { EAxis } from "../../edit";
import type { IPathLocation } from "../../path";

/**
 * Types de cotes.
 *
 * @example
 * ```ts
 * const kind: EDimensionKind = EDimensionKind.DISTANCE;
 * ```
 * @since 0.1.0
 */
export const EDimensionKind = {
  /** Distance entre deux points, éventuellement de deux pièces (repère du document). */
  DISTANCE: "distance",
  /** Longueur d'une plage de bord nommée, mesurée le long du contour. */
  EDGE_LENGTH: "edge-length",
  /** Largeur ou hauteur d'une pièce, dans son repère local (boîte englobante exacte). */
  EXTENT: "extent",
  /** Rayon d'un arc (origine d'arc), ou rayon de courbure en un point. */
  RADIUS: "radius",
} as const;

/** Valeur possible de {@link EDimensionKind}. */
export type EDimensionKind = (typeof EDimensionKind)[keyof typeof EDimensionKind];

/**
 * Comportement d'une cote quand l'utilisateur saisit une nouvelle valeur (décision D-027 :
 * règle simple, sans solveur de contraintes).
 *
 * @example
 * ```ts
 * const drive: EDimensionDrive = EDimensionDrive.SCALE;
 * ```
 * @since 0.1.0
 */
export const EDimensionDrive = {
  /** Cote de lecture : sa valeur ne se saisit pas. */
  NONE: "none",
  /** Met la pièce à l'échelle (proportionnellement) autour d'un point fixe. */
  SCALE: "scale",
  /** Déplace l'extrémité `to` d'une cote de distance le long de la cote. */
  MOVE: "move",
} as const;

/** Valeur possible de {@link EDimensionDrive}. */
export type EDimensionDrive = (typeof EDimensionDrive)[keyof typeof EDimensionDrive];

/**
 * Point d'une pièce désigné par une position sur son contour (`location`) ou par le nom d'un
 * de ses points nommés (`namedPoint`).
 *
 * @example
 * ```ts
 * const tip: PointRef = { partId: blade.id, namedPoint: "pointe" };
 * const corner: PointRef = { partId: plate.id, location: { anchorId: "a0", t: 0 } };
 * ```
 * @since 0.1.0
 */
export type PointRef =
  | { readonly partId: string; readonly location: IPathLocation }
  | { readonly partId: string; readonly namedPoint: string };

/**
 * Champs communs à toutes les cotes.
 *
 * @example
 * ```ts
 * const base: IDimensionBase = { id: "d1", offset: 8, drive: EDimensionDrive.NONE };
 * ```
 * @since 0.1.0
 */
export interface IDimensionBase {
  /** Identifiant, unique dans le document. */
  readonly id: string;
  /** Texte affiché avant la valeur (« Longueur »), facultatif. */
  readonly label?: string;
  /**
   * Décalage de la ligne de cote par rapport aux points mesurés (mm) ; le signe choisit le côté
   * (positif : à gauche du sens `from` → `to`).
   */
  readonly offset: number;
  /** Comportement à la saisie d'une valeur. */
  readonly drive: EDimensionDrive;
}

/**
 * Cote de distance entre deux points, directe ou projetée sur un axe du document.
 *
 * @example
 * ```ts
 * const length: IDistanceDimension = {
 *   id: "longueur",
 *   kind: EDimensionKind.DISTANCE,
 *   from: { partId: "lame", namedPoint: "talon" },
 *   to: { partId: "lame", namedPoint: "pointe" },
 *   offset: -10,
 *   drive: EDimensionDrive.SCALE,
 * };
 * ```
 * @since 0.1.0
 */
export interface IDistanceDimension extends IDimensionBase {
  /** Type de cote. */
  readonly kind: typeof EDimensionKind.DISTANCE;
  /** Premier point (point fixe d'une cote pilotante). */
  readonly from: PointRef;
  /** Second point (déplacé par une cote pilotante `MOVE`). */
  readonly to: PointRef;
  /** Projection horizontale (`X`) ou verticale (`Y`) ; absente : distance directe. */
  readonly axis?: EAxis;
}

/**
 * Cote de longueur d'une plage de bord nommée.
 *
 * @example
 * ```ts
 * const edge: IEdgeLengthDimension = {
 *   id: "tranchant",
 *   kind: EDimensionKind.EDGE_LENGTH,
 *   partId: "lame",
 *   edgeRange: "tranchant",
 *   offset: 6,
 *   drive: EDimensionDrive.NONE,
 * };
 * ```
 * @since 0.1.0
 */
export interface IEdgeLengthDimension extends IDimensionBase {
  /** Type de cote. */
  readonly kind: typeof EDimensionKind.EDGE_LENGTH;
  /** Pièce de la plage. */
  readonly partId: string;
  /** Nom de la plage de bord. */
  readonly edgeRange: string;
}

/**
 * Cote d'encombrement : largeur (`X`) ou hauteur (`Y`) d'une pièce dans son repère local.
 *
 * @example
 * ```ts
 * const width: IExtentDimension = {
 *   id: "largeur",
 *   kind: EDimensionKind.EXTENT,
 *   partId: "plaque",
 *   axis: EAxis.X,
 *   offset: -8,
 *   drive: EDimensionDrive.SCALE,
 * };
 * ```
 * @since 0.1.0
 */
export interface IExtentDimension extends IDimensionBase {
  /** Type de cote. */
  readonly kind: typeof EDimensionKind.EXTENT;
  /** Pièce mesurée. */
  readonly partId: string;
  /** Largeur (`X`) ou hauteur (`Y`). */
  readonly axis: EAxis;
}

/**
 * Cote de rayon en un point : rayon de l'arc s'il a une origine d'arc, rayon de courbure
 * sinon. Toujours de lecture.
 *
 * @example
 * ```ts
 * const fillet: IRadiusDimension = {
 *   id: "congé",
 *   kind: EDimensionKind.RADIUS,
 *   at: { partId: "plaque", location: { anchorId: "a4", t: 0.5 } },
 *   offset: 4,
 *   drive: EDimensionDrive.NONE,
 * };
 * ```
 * @since 0.1.0
 */
export interface IRadiusDimension extends IDimensionBase {
  /** Type de cote. */
  readonly kind: typeof EDimensionKind.RADIUS;
  /** Point mesuré. */
  readonly at: PointRef;
}

/**
 * Cote du document (union discriminée par `kind`) : annotation de mesure attachée aux pièces,
 * recalculée à chaque modification, éventuellement pilotante.
 *
 * @example
 * ```ts
 * const values = document.dimensions.map((dimension) => measureDimension(document, dimension));
 * ```
 * @since 0.1.0
 */
export type Dimension =
  IDistanceDimension | IEdgeLengthDimension | IExtentDimension | IRadiusDimension;

/**
 * Pièces visées par une cote.
 *
 * @param dimension - Cote.
 * @returns Les identifiants de pièces, sans doublon.
 * @example
 * ```ts
 * dimensionPartIds(length); // ["lame"]
 * ```
 * @since 0.1.0
 */
export function dimensionPartIds(dimension: Dimension): readonly string[] {
  switch (dimension.kind) {
    case EDimensionKind.DISTANCE:
      return [...new Set([dimension.from.partId, dimension.to.partId])];
    case EDimensionKind.RADIUS:
      return [dimension.at.partId];
    default:
      return [dimension.partId];
  }
}
