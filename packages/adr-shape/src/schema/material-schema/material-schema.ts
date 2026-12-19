import { z } from "zod";

import {
  EMaterialFinish,
  ESurfaceZone,
  type IMaterial,
  type IPartAppearance,
  type ISurfacePattern,
} from "../../material";
import { coordinateSchema, lengthSchema } from "../number-schemas";

/** Couleur `#rgb` ou `#rrggbb`, comme l'exige `createMaterial`. */
const hexColor = z.string().regex(/^#(?:[\da-f]{3}|[\da-f]{6})$/i);

/** Nombre de [0, 1]. */
const unit = z.number().min(0).max(1);

/**
 * Schéma d'un matériau : mêmes règles que `createMaterial` (couleurs hexadécimales, rugosité,
 * métallicité et intensité de teinte dans [0, 1], taille de texture strictement positive).
 *
 * @example
 * ```ts
 * const material = materialSchema.parse(await response.json());
 * ```
 * @since 0.1.0
 */
export const materialSchema: z.ZodType<IMaterial> = z.object({
  id: z.string().min(1),
  name: z.string(),
  color: hexColor,
  maps: z.object({
    color: z.string().optional(),
    normal: z.string().optional(),
    roughness: z.string().optional(),
    metalness: z.string().optional(),
  }),
  roughness: unit,
  metalness: unit,
  tint: z.object({ color: hexColor, intensity: unit }).optional(),
  finish: z.enum(EMaterialFinish),
  textureSize: lengthSchema,
  textureRotation: z.number(),
  // Comme les métadonnées d'une pièce (`part-schema` importe ce fichier : pas d'import inverse).
  metadata: z.record(z.string(), z.unknown()),
});

/** Schéma d'un motif de surface : mêmes règles que `createSurfacePattern`. */
const surfacePatternSchema: z.ZodType<ISurfacePattern> = z.object({
  id: z.string().min(1),
  edgeRanges: z.array(z.string().min(1)).optional(),
  zones: z
    .array(z.enum([ESurfaceZone.TOP, ESurfaceZone.BOTTOM, ESurfaceZone.SIDE]))
    .min(1)
    .refine((zones) => new Set(zones).size === zones.length, "Zones répétées."),
  width: lengthSchema,
  step: lengthSchema,
  offset: coordinateSchema,
  normalMap: z.string().min(1),
  strength: z.number().min(0),
  materialId: z.string().min(1).optional(),
});

/**
 * Schéma de l'apparence d'une pièce : matériau par défaut, matériaux par zone et motifs aux
 * identifiants uniques. L'existence des matériaux et des plages désignés relève de
 * `validateDocument`.
 *
 * @example
 * ```ts
 * const appearance = partAppearanceSchema.parse({ materialId: "noyer", zoneMaterials: {}, patterns: [] });
 * ```
 * @since 0.1.0
 */
export const partAppearanceSchema: z.ZodType<IPartAppearance> = z.object({
  materialId: z.string().min(1).optional(),
  zoneMaterials: z.partialRecord(z.enum(ESurfaceZone), z.string().min(1)),
  patterns: z
    .array(surfacePatternSchema)
    .refine(
      (patterns) => new Set(patterns.map(({ id }) => id)).size === patterns.length,
      "Identifiants de motif répétés.",
    ),
});
