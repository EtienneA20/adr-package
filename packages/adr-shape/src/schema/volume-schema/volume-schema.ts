import { z } from "zod";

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

/** Longueur strictement positive (mm). */
const length = z.number().positive();

/** Micro-biseau. */
const microBevelSchema = z.object({ width: length, angle: z.number() });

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
    width: length,
    edgeThickness: z.number().min(0),
    microBevel: microBevelSchema.optional(),
  }),
  z.object({ kind: z.literal(EEdgeProfileKind.BEVEL), width: length, height: length }),
  z.object({
    kind: z.literal(EEdgeProfileKind.CONCAVE),
    width: length,
    edgeThickness: z.number().min(0),
    radius: length,
    microBevel: microBevelSchema.optional(),
  }),
  z.object({
    kind: z.literal(EEdgeProfileKind.CONVEX),
    width: length,
    edgeThickness: z.number().min(0),
    bulge: z.number().min(0).max(1),
  }),
  z.object({ kind: z.literal(EEdgeProfileKind.ROUNDED), radius: length }),
  z.object({
    kind: z.literal(EEdgeProfileKind.CUSTOM),
    width: length,
    depth: length,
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
    thickness: length,
    offset: z.number().optional(),
    edges: z.array(edgeTreatmentSchema),
  }),
  z.object({
    kind: z.literal(EVolumeKind.LOFT),
    axis: z.object({ from: vec2Schema, to: vec2Schema }),
    sections: z.array(z.object({ position: z.number().min(0).max(1), path: pathSchema })).min(2),
    interpolation: z.enum(ESectionInterpolation),
    offset: z.number().optional(),
  }),
]);
