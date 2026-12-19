import { z } from "zod";

import { EDimensionDrive, EDimensionKind, type Dimension, type PointRef } from "../../document";
import { EAxis } from "../../edit";
import { coordinateSchema } from "../number-schemas";
import { locationSchema } from "../part-schema";

/** Point d'une pièce : position sur son contour ou point nommé. */
const pointRefSchema: z.ZodType<PointRef> = z.union([
  z.object({ partId: z.string().min(1), location: locationSchema }),
  z.object({ partId: z.string().min(1), namedPoint: z.string().min(1) }),
]);

/** Champs communs à toutes les cotes. */
const base = {
  id: z.string().min(1),
  label: z.string().optional(),
  offset: coordinateSchema,
  drive: z.enum(EDimensionDrive),
};

/**
 * Schéma d'une cote (union discriminée par `kind`). Vérifie la structure ; les pièces visées
 * sont contrôlées par `shapeDocumentSchema`, les ancres et repères par `validateDocument`.
 *
 * @example
 * ```ts
 * const dimension = dimensionSchema.parse(JSON.parse(clipboardText));
 * ```
 * @since 0.1.0
 */
export const dimensionSchema: z.ZodType<Dimension> = z.discriminatedUnion("kind", [
  z.object({
    ...base,
    kind: z.literal(EDimensionKind.DISTANCE),
    from: pointRefSchema,
    to: pointRefSchema,
    axis: z.enum(EAxis).optional(),
  }),
  z.object({
    ...base,
    kind: z.literal(EDimensionKind.EDGE_LENGTH),
    partId: z.string().min(1),
    edgeRange: z.string().min(1),
  }),
  z.object({
    ...base,
    kind: z.literal(EDimensionKind.EXTENT),
    partId: z.string().min(1),
    axis: z.enum(EAxis),
  }),
  z.object({ ...base, kind: z.literal(EDimensionKind.RADIUS), at: pointRefSchema }),
]);
