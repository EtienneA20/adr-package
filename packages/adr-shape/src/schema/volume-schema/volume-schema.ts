import { z } from "zod";

import { MAX_COORDINATE } from "../../units";
import {
  EEdgeFace,
  EEdgeProfileKind,
  ESectionInterpolation,
  EVolumeKind,
  type EdgeProfile,
  type IEdgeTreatment,
  type PartVolume,
} from "../../volume";
import { pathSchema, vec2Schema } from "../geometry-schemas";
import { coordinateSchema, lengthSchema } from "../number-schemas";

/** Micro-biseau. */
const microBevelSchema = z.object({ width: lengthSchema, angle: z.number() });

/**
 * Schéma d'un profil de bord : préréglage et paramètres. Les règles qui dépendent de la pièce
 * (épaisseur au bord sous l'épaisseur, rayon du creux, courbe monotone) relèvent de
 * `validatePartVolume`.
 *
 * @example
 * ```ts
 * const profile = edgeProfileSchema.parse({ kind: "rounded", radius: 3 });
 * ```
 * @since 0.1.0
 */
export const edgeProfileSchema: z.ZodType<EdgeProfile> = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal(EEdgeProfileKind.FLAT),
    width: lengthSchema,
    edgeThickness: z.number().min(0).max(MAX_COORDINATE),
    microBevel: microBevelSchema.optional(),
  }),
  z.object({ kind: z.literal(EEdgeProfileKind.BEVEL), width: lengthSchema, height: lengthSchema }),
  z.object({
    kind: z.literal(EEdgeProfileKind.CONCAVE),
    width: lengthSchema,
    edgeThickness: z.number().min(0).max(MAX_COORDINATE),
    radius: lengthSchema,
    microBevel: microBevelSchema.optional(),
  }),
  z.object({
    kind: z.literal(EEdgeProfileKind.CONVEX),
    width: lengthSchema,
    edgeThickness: z.number().min(0).max(MAX_COORDINATE),
    bulge: z.number().min(0).max(1),
  }),
  z.object({ kind: z.literal(EEdgeProfileKind.ROUNDED), radius: lengthSchema }),
  z.object({
    kind: z.literal(EEdgeProfileKind.CUSTOM),
    width: lengthSchema,
    depth: lengthSchema,
    curve: pathSchema,
  }),
]);

/** Schéma d'un traitement de bord. */
const edgeTreatmentSchema: z.ZodType<IEdgeTreatment> = z.object({
  id: z.string().min(1),
  edgeRanges: z.array(z.string().min(1)).optional(),
  faces: z.enum(EEdgeFace),
  profile: edgeProfileSchema,
});

/**
 * Schéma du volume d'une pièce : plaque (épaisseur strictement positive, traitements aux
 * identifiants quelconques) ou loft (axe, au moins deux sections de positions dans [0, 1]).
 *
 * @example
 * ```ts
 * const volume = partVolumeSchema.parse({ kind: "extrusion", thickness: 4, edges: [] });
 * ```
 * @since 0.1.0
 */
export const partVolumeSchema: z.ZodType<PartVolume> = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal(EVolumeKind.EXTRUSION),
    thickness: lengthSchema,
    offset: coordinateSchema.optional(),
    edges: z.array(edgeTreatmentSchema),
  }),
  z.object({
    kind: z.literal(EVolumeKind.LOFT),
    axis: z.object({ from: vec2Schema, to: vec2Schema }),
    sections: z.array(z.object({ position: z.number().min(0).max(1), path: pathSchema })).min(2),
    interpolation: z.enum(ESectionInterpolation),
    offset: coordinateSchema.optional(),
  }),
]);
