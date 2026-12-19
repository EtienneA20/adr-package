import { z } from "zod";

import type { IReferenceImage } from "../../document";
import { vec2Schema } from "../geometry-schemas";
import { lengthSchema } from "../number-schemas";

/**
 * Schéma d'un calque de référence : dimensions de l'image et échelle strictement positives,
 * opacité de 0 à 1.
 *
 * @example
 * ```ts
 * const reference = referenceImageSchema.parse(saved);
 * ```
 * @since 0.1.0
 */
export const referenceImageSchema: z.ZodType<IReferenceImage> = z.object({
  id: z.string().min(1),
  name: z.string(),
  source: z.string(),
  width: lengthSchema,
  height: lengthSchema,
  position: vec2Schema,
  rotation: z.number(),
  scale: lengthSchema,
  opacity: z.number().min(0).max(1),
  visible: z.boolean(),
  locked: z.boolean(),
});
