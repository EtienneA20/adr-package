import { z } from "zod";

import { EShapeCommandType, type ShapeCommand } from "../../command";
import { EHandleSide } from "../../edit";
import { EAnchorKind } from "../../path";
import { ELengthUnit } from "../../units";
import { dimensionSchema } from "../dimension-schema";
import { gridSchema } from "../document-schema";
import { contourSchema, vec2Schema } from "../geometry-schemas";
import { materialSchema, partAppearanceSchema } from "../material-schema";
import { isWithinDepth, MAX_COMMAND_DEPTH } from "../nesting-depth";
import {
  edgeRangeSchema,
  metadataSchema,
  namedPointSchema,
  partSchema,
  placementSchema,
} from "../part-schema";
import { referenceImageSchema } from "../reference-image-schema";
import { partVolumeSchema } from "../volume-schema";

/** Identifiant non vide. */
const id = z.string().min(1);

/**
 * Schéma d'une commande : son type et ses champs.
 *
 * @typeParam T - Type de la commande.
 * @typeParam S - Champs.
 * @param type - Type de la commande.
 * @param shape - Schémas des champs.
 * @returns Le schéma.
 */
const command = <T extends EShapeCommandType, S extends z.ZodRawShape>(type: T, shape: S) =>
  z.object({ type: z.literal(type), ...shape });

/** Schémas des commandes d'ancre et de coin. */
const geometryCommandSchemas = [
  command(EShapeCommandType.MOVE_ANCHOR, { partId: id, anchorId: id, position: vec2Schema }),
  command(EShapeCommandType.SET_HANDLE, {
    partId: id,
    anchorId: id,
    side: z.enum(EHandleSide),
    handle: vec2Schema,
  }),
  command(EShapeCommandType.SET_ANCHOR_KIND, {
    partId: id,
    anchorId: id,
    kind: z.enum(EAnchorKind),
  }),
  command(EShapeCommandType.SET_ANCHOR_LOCKED, { partId: id, anchorId: id, locked: z.boolean() }),
  command(EShapeCommandType.INSERT_ANCHOR, {
    partId: id,
    location: z.object({ anchorId: id, t: z.number().min(0).max(1) }),
    anchorId: id,
  }),
  command(EShapeCommandType.REMOVE_ANCHOR, { partId: id, anchorId: id }),
  command(EShapeCommandType.FILLET_CORNER, {
    partId: id,
    anchorId: id,
    radius: z.number().positive(),
  }),
  command(EShapeCommandType.CHAMFER_CORNER, {
    partId: id,
    anchorId: id,
    distance: z.number().positive(),
  }),
] as const;

/** Schéma récursif d'une commande, sans contrôle de la profondeur des lots. */
const anyCommandSchema: z.ZodType<ShapeCommand> = z.lazy(() =>
  z.discriminatedUnion("type", [
    command(EShapeCommandType.SET_DISPLAY_UNIT, { unit: z.enum(ELengthUnit) }),
    command(EShapeCommandType.SET_GRID, { grid: gridSchema }),
    command(EShapeCommandType.SET_DOCUMENT_METADATA, { metadata: metadataSchema }),
    command(EShapeCommandType.ADD_PART, { part: partSchema, index: z.int().min(0).optional() }),
    command(EShapeCommandType.REMOVE_PART, { partId: id }),
    command(EShapeCommandType.MOVE_PART_IN_ORDER, { partId: id, index: z.int().min(0) }),
    command(EShapeCommandType.RENAME_PART, { partId: id, name: z.string() }),
    command(EShapeCommandType.SET_PART_METADATA, { partId: id, metadata: metadataSchema }),
    command(EShapeCommandType.SET_PLACEMENT, { partId: id, placement: placementSchema }),
    command(EShapeCommandType.SET_PART_LOCKED, { partId: id, locked: z.boolean() }),
    command(EShapeCommandType.SET_PART_VOLUME, { partId: id, volume: partVolumeSchema.optional() }),
    command(EShapeCommandType.SET_CONTOUR, { partId: id, contour: contourSchema }),
    ...geometryCommandSchemas,
    command(EShapeCommandType.SET_NAMED_POINT, { partId: id, point: namedPointSchema }),
    command(EShapeCommandType.REMOVE_NAMED_POINT, { partId: id, name: z.string() }),
    command(EShapeCommandType.SET_EDGE_RANGE, { partId: id, range: edgeRangeSchema }),
    command(EShapeCommandType.REMOVE_EDGE_RANGE, { partId: id, name: z.string() }),
    command(EShapeCommandType.SET_DIMENSION, {
      dimension: dimensionSchema,
      index: z.int().min(0).optional(),
    }),
    command(EShapeCommandType.REMOVE_DIMENSION, { dimensionId: id }),
    command(EShapeCommandType.SET_REFERENCE, {
      reference: referenceImageSchema,
      index: z.int().min(0).optional(),
    }),
    command(EShapeCommandType.REMOVE_REFERENCE, { referenceId: id }),
    command(EShapeCommandType.SET_MATERIAL, {
      material: materialSchema,
      index: z.int().min(0).optional(),
    }),
    command(EShapeCommandType.REMOVE_MATERIAL, { materialId: id }),
    command(EShapeCommandType.SET_PART_APPEARANCE, {
      partId: id,
      appearance: partAppearanceSchema.optional(),
    }),
    command(EShapeCommandType.BATCH, { commands: z.array(anyCommandSchema) }),
    command(EShapeCommandType.RESTORE_PART, { part: partSchema }),
  ]),
);

/**
 * Schéma d'une commande (`ShapeCommand`), lots compris : pour valider une commande reçue du
 * réseau ou relue d'un journal avant de l'appliquer. Les références (pièce, ancre, repère)
 * ne sont vérifiées qu'à l'application, par `applyCommand`. Une commande trop imbriquée (lots dans
 * des lots, plus de 150 niveaux de JSON) est refusée.
 *
 * @example
 * ```ts
 * socket.on("command", (data: unknown) => {
 *   state = execute(state, shapeCommandSchema.parse(data));
 * });
 * ```
 * @since 0.1.0
 */
export const shapeCommandSchema: z.ZodType<ShapeCommand> = z
  .unknown()
  .refine(
    (value) => isWithinDepth(value, MAX_COMMAND_DEPTH),
    `Plus de ${String(MAX_COMMAND_DEPTH)} niveaux d'imbrication.`,
  )
  .pipe(anyCommandSchema);
