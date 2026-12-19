import { z } from "zod";

import { createContour } from "../../create";
import type { ShapeError } from "../../errors";
import { EAnchorKind, type IAnchor, type IContour, type IPath } from "../../path";
import type { IVec2 } from "../../vector";
import { coordinateSchema } from "../number-schemas";

/**
 * Schéma d'un point ou d'un vecteur 2D (nombres finis).
 *
 * @example
 * ```ts
 * vec2Schema.parse({ x: 1, y: 2 });
 * ```
 * @since 0.1.0
 */
export const vec2Schema: z.ZodType<IVec2> = z.object({
  x: coordinateSchema,
  y: coordinateSchema,
});

/** Origine d'arc : rayon positif, balayage non nul. */
const arcOriginSchema = z.object({
  // Non borné : le centre d'un arc presque plat est très loin de la pièce.
  center: z.object({ x: z.number(), y: z.number() }),
  radius: z.number().positive(),
  startAngle: z.number(),
  sweepAngle: z.number().refine((sweep) => sweep !== 0, "Le balayage de l'arc est nul."),
});

/**
 * Schéma d'une ancre : identifiant non vide, position, poignées, type et origine d'arc
 * facultative.
 *
 * @example
 * ```ts
 * anchorSchema.parse({
 *   id: "a1",
 *   position: { x: 0, y: 0 },
 *   handleIn: { x: 0, y: 0 },
 *   handleOut: { x: 0, y: 0 },
 *   kind: "sharp",
 * });
 * ```
 * @since 0.1.0
 */
export const anchorSchema: z.ZodType<IAnchor> = z.object({
  id: z.string().min(1),
  position: vec2Schema,
  handleIn: vec2Schema,
  handleOut: vec2Schema,
  kind: z.enum(EAnchorKind),
  arc: arcOriginSchema.optional(),
  locked: z.boolean().optional(),
});

/**
 * Schéma d'un tracé : au moins deux ancres, ouvert ou fermé.
 *
 * @example
 * ```ts
 * const path = pathSchema.parse(JSON.parse(text));
 * ```
 * @since 0.1.0
 */
export const pathSchema: z.ZodType<IPath> = z.object({
  anchors: z.array(anchorSchema).min(2),
  closed: z.boolean(),
});

/**
 * Schéma d'un contour : tracés fermés et identifiants d'ancres uniques dans le contour
 * (mêmes règles que `createContour`). La validité géométrique (auto-intersections, trous)
 * reste l'affaire de `validateContour`.
 *
 * @example
 * ```ts
 * const result = contourSchema.safeParse(input);
 * ```
 * @since 0.1.0
 */
export const contourSchema: z.ZodType<IContour> = z
  .object({ outer: pathSchema, holes: z.array(pathSchema) })
  .superRefine((contour, context) => {
    try {
      createContour(contour.outer, contour.holes);
    } catch (error) {
      context.addIssue({ code: "custom", message: (error as ShapeError).message });
    }
  });
