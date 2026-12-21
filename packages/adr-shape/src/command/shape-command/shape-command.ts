import type { Dimension, IGridSettings, IPart, IReferenceImage, Placement } from "../../document";
import type { EHandleSide } from "../../edit";
import type { IMaterial, IPartAppearance } from "../../material";
import type { EAnchorKind, IContour, IEdgeRange, INamedPoint, IPathLocation } from "../../path";
import type { ELengthUnit } from "../../units";
import type { IVec2 } from "../../vector";
import type { PartVolume } from "../../volume";
import type { EShapeCommandType } from "../command-type";

/**
 * Change l'unité d'affichage du document.
 *
 * @example
 * ```ts
 * const command: ISetDisplayUnitCommand = { type: EShapeCommandType.SET_DISPLAY_UNIT, unit: ELengthUnit.INCH };
 * ```
 * @since 0.1.0
 */
export interface ISetDisplayUnitCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.SET_DISPLAY_UNIT;
  /** Nouvelle unité. */
  readonly unit: ELengthUnit;
}

/**
 * Change la grille du document.
 *
 * @example
 * ```ts
 * const command: ISetGridCommand = { type: EShapeCommandType.SET_GRID, grid: { spacing: 5, subdivisions: 5 } };
 * ```
 * @since 0.1.0
 */
export interface ISetGridCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.SET_GRID;
  /** Nouvelle grille. */
  readonly grid: IGridSettings;
}

/**
 * Remplace les métadonnées du document.
 *
 * @example
 * ```ts
 * const command: ISetDocumentMetadataCommand = { type: EShapeCommandType.SET_DOCUMENT_METADATA, metadata: { client: "atelier" } };
 * ```
 * @since 0.1.0
 */
export interface ISetDocumentMetadataCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.SET_DOCUMENT_METADATA;
  /** Nouvelles métadonnées (valeurs JSON). */
  readonly metadata: Readonly<Record<string, unknown>>;
}

/**
 * Ajoute une pièce, à la fin de l'ordre de dessin ou à `index`.
 *
 * @example
 * ```ts
 * const command: IAddPartCommand = { type: EShapeCommandType.ADD_PART, part: createPart(contour, { name: "Plaque" }) };
 * ```
 * @since 0.1.0
 */
export interface IAddPartCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.ADD_PART;
  /** Pièce à ajouter (identifiant unique dans le document). */
  readonly part: IPart;
  /** Position dans l'ordre de dessin (défaut : au-dessus des autres). */
  readonly index?: number;
}

/**
 * Supprime une pièce. Refusée si une autre pièce y est ancrée.
 *
 * @example
 * ```ts
 * const command: IRemovePartCommand = { type: EShapeCommandType.REMOVE_PART, partId: plate.id };
 * ```
 * @since 0.1.0
 */
export interface IRemovePartCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.REMOVE_PART;
  /** Identifiant de la pièce. */
  readonly partId: string;
}

/**
 * Déplace une pièce dans l'ordre de dessin.
 *
 * @example
 * ```ts
 * const command: IMovePartInOrderCommand = { type: EShapeCommandType.MOVE_PART_IN_ORDER, partId: plate.id, index: 0 };
 * ```
 * @since 0.1.0
 */
export interface IMovePartInOrderCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.MOVE_PART_IN_ORDER;
  /** Identifiant de la pièce. */
  readonly partId: string;
  /** Nouvelle position (0 : tout en dessous). */
  readonly index: number;
}

/**
 * Renomme une pièce.
 *
 * @example
 * ```ts
 * const command: IRenamePartCommand = { type: EShapeCommandType.RENAME_PART, partId: plate.id, name: "Plaque avant" };
 * ```
 * @since 0.1.0
 */
export interface IRenamePartCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.RENAME_PART;
  /** Identifiant de la pièce. */
  readonly partId: string;
  /** Nouveau nom. */
  readonly name: string;
}

/**
 * Remplace les métadonnées d'une pièce.
 *
 * @example
 * ```ts
 * const command: ISetPartMetadataCommand = { type: EShapeCommandType.SET_PART_METADATA, partId: plate.id, metadata: { essence: "noyer" } };
 * ```
 * @since 0.1.0
 */
export interface ISetPartMetadataCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.SET_PART_METADATA;
  /** Identifiant de la pièce. */
  readonly partId: string;
  /** Nouvelles métadonnées (valeurs JSON). */
  readonly metadata: Readonly<Record<string, unknown>>;
}

/**
 * Change le placement d'une pièce. Refusée si l'ancrage vise une pièce ou un point absent, ou crée un cycle.
 *
 * @example
 * ```ts
 * const command: ISetPlacementCommand = { type: EShapeCommandType.SET_PLACEMENT, partId: plate.id, placement: freePlacement(vec2(50, 0)) };
 * ```
 * @since 0.1.0
 */
export interface ISetPlacementCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.SET_PLACEMENT;
  /** Identifiant de la pièce. */
  readonly partId: string;
  /** Nouveau placement. */
  readonly placement: Placement;
}

/**
 * Remplace le contour d'une pièce : enregistre le résultat de n'importe quelle opération d'édition (`offsetContour`, `scaleToSize`, `mirrorComplete`…). Les repères de la pièce sont gardés tels quels.
 *
 * @example
 * ```ts
 * const command: ISetContourCommand = { type: EShapeCommandType.SET_CONTOUR, partId: plate.id, contour: scaleToSize(plate.contour, { axis: EAxis.X, size: 210 }) };
 * ```
 * @since 0.1.0
 */
export interface ISetContourCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.SET_CONTOUR;
  /** Identifiant de la pièce. */
  readonly partId: string;
  /** Nouveau contour. */
  readonly contour: IContour;
}

/**
 * Déplace une ancre (voir `moveAnchor`).
 *
 * @example
 * ```ts
 * const command: IMoveAnchorCommand = { type: EShapeCommandType.MOVE_ANCHOR, partId: plate.id, anchorId: corner.id, position: vec2(0, 5) };
 * ```
 * @since 0.1.0
 */
export interface IMoveAnchorCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.MOVE_ANCHOR;
  /** Identifiant de la pièce. */
  readonly partId: string;
  /** Identifiant de l'ancre. */
  readonly anchorId: string;
  /** Nouvelle position (repère local de la pièce, mm). */
  readonly position: IVec2;
}

/**
 * Change une poignée d'une ancre (voir `setHandle`).
 *
 * @example
 * ```ts
 * const command: ISetHandleCommand = { type: EShapeCommandType.SET_HANDLE, partId: plate.id, anchorId: corner.id, side: EHandleSide.OUT, handle: vec2(5, 0) };
 * ```
 * @since 0.1.0
 */
export interface ISetHandleCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.SET_HANDLE;
  /** Identifiant de la pièce. */
  readonly partId: string;
  /** Identifiant de l'ancre. */
  readonly anchorId: string;
  /** Poignée modifiée. */
  readonly side: EHandleSide;
  /** Nouvelle poignée, relative à l'ancre (mm). */
  readonly handle: IVec2;
}

/**
 * Change le type d'une ancre (voir `setAnchorKind`).
 *
 * @example
 * ```ts
 * const command: ISetAnchorKindCommand = { type: EShapeCommandType.SET_ANCHOR_KIND, partId: plate.id, anchorId: corner.id, kind: EAnchorKind.SMOOTH };
 * ```
 * @since 0.1.0
 */
export interface ISetAnchorKindCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.SET_ANCHOR_KIND;
  /** Identifiant de la pièce. */
  readonly partId: string;
  /** Identifiant de l'ancre. */
  readonly anchorId: string;
  /** Nouveau type. */
  readonly kind: EAnchorKind;
}

/**
 * Insère une ancre sans changer la forme (voir `insertAnchor`). L'identifiant de la nouvelle ancre est dans la commande, pour qu'un rejeu donne le même document.
 *
 * @example
 * ```ts
 * const command: IInsertAnchorCommand = { type: EShapeCommandType.INSERT_ANCHOR, partId: plate.id, location: { anchorId: corner.id, t: 0.5 }, anchorId: crypto.randomUUID() };
 * ```
 * @since 0.1.0
 */
export interface IInsertAnchorCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.INSERT_ANCHOR;
  /** Identifiant de la pièce. */
  readonly partId: string;
  /** Position d'insertion. */
  readonly location: IPathLocation;
  /** Identifiant de la nouvelle ancre (unique dans le contour). */
  readonly anchorId: string;
}

/**
 * Supprime une ancre (voir `removeAnchor`). Les repères dont la position disparaît sont retirés.
 *
 * @example
 * ```ts
 * const command: IRemoveAnchorCommand = { type: EShapeCommandType.REMOVE_ANCHOR, partId: plate.id, anchorId: corner.id };
 * ```
 * @since 0.1.0
 */
export interface IRemoveAnchorCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.REMOVE_ANCHOR;
  /** Identifiant de la pièce. */
  readonly partId: string;
  /** Identifiant de l'ancre. */
  readonly anchorId: string;
}

/**
 * Arrondit un coin par un arc tangent à ses côtés (`filletCorner`) : les repères et les cotes
 * suivent. Les ancres créées tirent leur identifiant de celui du coin, pour qu'un journal rejoué
 * donne le même document.
 *
 * @example
 * ```ts
 * const command: IFilletCornerCommand = { type: EShapeCommandType.FILLET_CORNER, partId, anchorId, radius: 3 };
 * ```
 * @since 0.2.0
 */
export interface IFilletCornerCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.FILLET_CORNER;
  /** Identifiant de la pièce. */
  readonly partId: string;
  /** Ancre du coin. */
  readonly anchorId: string;
  /** Rayon de l'arc (mm). */
  readonly radius: number;
}

/**
 * Coupe un coin par une droite (`chamferCorner`) : les repères et les cotes suivent.
 *
 * @example
 * ```ts
 * const command: IChamferCornerCommand = { type: EShapeCommandType.CHAMFER_CORNER, partId, anchorId, distance: 2 };
 * ```
 * @since 0.2.0
 */
export interface IChamferCornerCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.CHAMFER_CORNER;
  /** Identifiant de la pièce. */
  readonly partId: string;
  /** Ancre du coin. */
  readonly anchorId: string;
  /** Distance du coin à chaque extrémité du chanfrein (mm). */
  readonly distance: number;
}

/**
 * Ajoute un point nommé, ou remplace celui qui porte le même nom.
 *
 * @example
 * ```ts
 * const command: ISetNamedPointCommand = { type: EShapeCommandType.SET_NAMED_POINT, partId: blade.id, point: { name: "junction", location: { anchorId: heel.id, t: 0 } } };
 * ```
 * @since 0.1.0
 */
export interface ISetNamedPointCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.SET_NAMED_POINT;
  /** Identifiant de la pièce. */
  readonly partId: string;
  /** Point nommé. */
  readonly point: INamedPoint;
}

/**
 * Supprime un point nommé. Refusée si un ancrage l'utilise.
 *
 * @example
 * ```ts
 * const command: IRemoveNamedPointCommand = { type: EShapeCommandType.REMOVE_NAMED_POINT, partId: blade.id, name: "junction" };
 * ```
 * @since 0.1.0
 */
export interface IRemoveNamedPointCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.REMOVE_NAMED_POINT;
  /** Identifiant de la pièce. */
  readonly partId: string;
  /** Nom du point. */
  readonly name: string;
}

/**
 * Ajoute une plage de bord, ou remplace celle qui porte le même nom.
 *
 * @example
 * ```ts
 * const command: ISetEdgeRangeCommand = { type: EShapeCommandType.SET_EDGE_RANGE, partId: blade.id, range: { name: "tranchant", start, end } };
 * ```
 * @since 0.1.0
 */
export interface ISetEdgeRangeCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.SET_EDGE_RANGE;
  /** Identifiant de la pièce. */
  readonly partId: string;
  /** Plage de bord. */
  readonly range: IEdgeRange;
}

/**
 * Supprime une plage de bord.
 *
 * @example
 * ```ts
 * const command: IRemoveEdgeRangeCommand = { type: EShapeCommandType.REMOVE_EDGE_RANGE, partId: blade.id, name: "tranchant" };
 * ```
 * @since 0.1.0
 */
export interface IRemoveEdgeRangeCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.REMOVE_EDGE_RANGE;
  /** Identifiant de la pièce. */
  readonly partId: string;
  /** Nom de la plage. */
  readonly name: string;
}

/**
 * Applique une suite de commandes dans l'ordre ; elles sont annulées ensemble. Si l'une échoue, aucune n'est appliquée.
 *
 * @example
 * ```ts
 * const command: IBatchCommand = { type: EShapeCommandType.BATCH, commands: [rename, move] };
 * ```
 * @since 0.1.0
 */
export interface IBatchCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.BATCH;
  /** Commandes, dans l'ordre d'application. */
  readonly commands: readonly ShapeCommand[];
}

/**
 * Verrouille ou déverrouille une pièce dans l'éditeur.
 *
 * @example
 * ```ts
 * const command: ISetPartLockedCommand = { type: EShapeCommandType.SET_PART_LOCKED, partId: plate.id, locked: true };
 * ```
 * @since 0.1.0
 */
export interface ISetPartLockedCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.SET_PART_LOCKED;
  /** Identifiant de la pièce. */
  readonly partId: string;
  /** Nouvel état du verrou. */
  readonly locked: boolean;
}

/**
 * Donne un volume à une pièce, le remplace, ou le retire (`volume` absent : la pièce redevient
 * plane).
 *
 * @example
 * ```ts
 * const command: ISetPartVolumeCommand = {
 *   type: EShapeCommandType.SET_PART_VOLUME,
 *   partId: plate.id,
 *   volume: createExtrusion(6),
 * };
 * ```
 * @since 0.1.0
 */
export interface ISetPartVolumeCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.SET_PART_VOLUME;
  /** Identifiant de la pièce. */
  readonly partId: string;
  /** Nouveau volume ; absent : retire le volume. */
  readonly volume?: PartVolume;
}

/**
 * Verrouille ou déverrouille une ancre dans l'éditeur : une ancre verrouillée reste
 * sélectionnable, mais l'éditeur ne la déplace plus, ne la supprime plus et ne change plus ses
 * poignées (le déplacement de la pièce entière reste possible). Comme le verrou d'une pièce,
 * il guide l'édition et ne bloque pas les commandes appliquées directement.
 *
 * @example
 * ```ts
 * const command: ISetAnchorLockedCommand = {
 *   type: EShapeCommandType.SET_ANCHOR_LOCKED,
 *   partId: plate.id,
 *   anchorId: corner.id,
 *   locked: true,
 * };
 * ```
 * @since 0.1.0
 */
export interface ISetAnchorLockedCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.SET_ANCHOR_LOCKED;
  /** Identifiant de la pièce. */
  readonly partId: string;
  /** Identifiant de l'ancre. */
  readonly anchorId: string;
  /** Nouvel état du verrou. */
  readonly locked: boolean;
}

/**
 * Ajoute une cote, ou remplace celle de même identifiant (à sa place). Refusée si la cote vise une pièce absente.
 *
 * @example
 * ```ts
 * const command: ISetDimensionCommand = { type: EShapeCommandType.SET_DIMENSION, dimension: width };
 * ```
 * @since 0.1.0
 */
export interface ISetDimensionCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.SET_DIMENSION;
  /** Cote. */
  readonly dimension: Dimension;
  /** Position d'une nouvelle cote dans la liste (défaut : à la fin) ; ignorée pour un remplacement. */
  readonly index?: number;
}

/**
 * Supprime une cote.
 *
 * @example
 * ```ts
 * const command: IRemoveDimensionCommand = { type: EShapeCommandType.REMOVE_DIMENSION, dimensionId: "largeur" };
 * ```
 * @since 0.1.0
 */
export interface IRemoveDimensionCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.REMOVE_DIMENSION;
  /** Identifiant de la cote. */
  readonly dimensionId: string;
}

/**
 * Ajoute un calque de référence, ou remplace celui de même identifiant (à sa place).
 *
 * @example
 * ```ts
 * const command: ISetReferenceCommand = { type: EShapeCommandType.SET_REFERENCE, reference: calibrated };
 * ```
 * @since 0.1.0
 */
export interface ISetReferenceCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.SET_REFERENCE;
  /** Calque. */
  readonly reference: IReferenceImage;
  /** Position d'un nouveau calque dans la liste (défaut : au-dessus des autres) ; ignorée pour un remplacement. */
  readonly index?: number;
}

/**
 * Supprime un calque de référence.
 *
 * @example
 * ```ts
 * const command: IRemoveReferenceCommand = { type: EShapeCommandType.REMOVE_REFERENCE, referenceId: photo.id };
 * ```
 * @since 0.1.0
 */
export interface IRemoveReferenceCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.REMOVE_REFERENCE;
  /** Identifiant du calque. */
  readonly referenceId: string;
}

/**
 * Remplace une pièce existante par un instantané de même identifiant : l'inverse exact des opérations qu'on ne sait pas défaire autrement (suppression d'ancre, changement de repères).
 *
 * @example
 * ```ts
 * const command: IRestorePartCommand = { type: EShapeCommandType.RESTORE_PART, part: savedPart };
 * ```
 * @since 0.1.0
 */
export interface IRestorePartCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.RESTORE_PART;
  /** Instantané de la pièce. */
  readonly part: IPart;
}

/**
 * Ajoute un matériau au document, ou remplace celui de même identifiant (à sa place). Les
 * pièces le désignent ensuite par son identifiant (`SET_PART_APPEARANCE`).
 *
 * @example
 * ```ts
 * const command: ISetMaterialCommand = { type: EShapeCommandType.SET_MATERIAL, material: walnut };
 * ```
 * @since 0.1.0
 */
export interface ISetMaterialCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.SET_MATERIAL;
  /** Matériau, revérifié par `createMaterial`. */
  readonly material: IMaterial;
  /** Position d'un nouveau matériau dans la liste (défaut : à la fin) ; ignorée pour un remplacement. */
  readonly index?: number;
}

/**
 * Retire un matériau du document ; refusé tant qu'une pièce ou un motif l'utilise.
 *
 * @example
 * ```ts
 * const command: IRemoveMaterialCommand = { type: EShapeCommandType.REMOVE_MATERIAL, materialId: "noyer" };
 * ```
 * @since 0.1.0
 */
export interface IRemoveMaterialCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.REMOVE_MATERIAL;
  /** Identifiant du matériau. */
  readonly materialId: string;
}

/**
 * Donne une apparence à une pièce (matériaux, motifs de surface), la remplace, ou la retire
 * (`appearance` absente : matériaux d'aperçu).
 *
 * @example
 * ```ts
 * const command: ISetPartAppearanceCommand = {
 *   type: EShapeCommandType.SET_PART_APPEARANCE,
 *   partId: plate.id,
 *   appearance: { materialId: "noyer", zoneMaterials: {}, patterns: [] },
 * };
 * ```
 * @since 0.1.0
 */
export interface ISetPartAppearanceCommand {
  /** Type de la commande. */
  readonly type: typeof EShapeCommandType.SET_PART_APPEARANCE;
  /** Identifiant de la pièce. */
  readonly partId: string;
  /** Nouvelle apparence ; absente : retire l'apparence. */
  readonly appearance?: IPartAppearance;
}

/**
 * Commande de modification d'un document : union discriminée par `type`
 * ({@link EShapeCommandType}). Une commande est un objet JSON (sérialisable par
 * `stableStringify`, validable par `shapeCommandSchema`) qui contient tout ce qu'il faut pour
 * être rejouée à l'identique ; `applyCommand` l'applique et calcule son inverse.
 *
 * @example
 * ```ts
 * const commands: ShapeCommand[] = [
 *   { type: EShapeCommandType.RENAME_PART, partId: plate.id, name: "Plaque" },
 *   { type: EShapeCommandType.MOVE_ANCHOR, partId: plate.id, anchorId: corner.id, position: vec2(0, 5) },
 * ];
 * ```
 * @since 0.1.0
 */
export type ShapeCommand =
  | ISetDisplayUnitCommand
  | ISetGridCommand
  | ISetDocumentMetadataCommand
  | IAddPartCommand
  | IRemovePartCommand
  | IMovePartInOrderCommand
  | IRenamePartCommand
  | ISetPartMetadataCommand
  | ISetPlacementCommand
  | ISetPartLockedCommand
  | ISetPartVolumeCommand
  | ISetAnchorLockedCommand
  | ISetContourCommand
  | IMoveAnchorCommand
  | ISetHandleCommand
  | ISetAnchorKindCommand
  | IInsertAnchorCommand
  | IRemoveAnchorCommand
  | IFilletCornerCommand
  | IChamferCornerCommand
  | ISetNamedPointCommand
  | IRemoveNamedPointCommand
  | ISetEdgeRangeCommand
  | IRemoveEdgeRangeCommand
  | ISetDimensionCommand
  | IRemoveDimensionCommand
  | ISetReferenceCommand
  | IRemoveReferenceCommand
  | ISetMaterialCommand
  | IRemoveMaterialCommand
  | ISetPartAppearanceCommand
  | IBatchCommand
  | IRestorePartCommand;
