import { z } from "zod";

import {
  createDocument,
  SCHEMA_VERSION,
  type IGridSettings,
  type IShapeDocument,
} from "../../document";
import type { ShapeError } from "../../errors";
import { ELengthUnit } from "../../units";
import { metadataSchema, partSchema } from "../part-schema";

/**
 * Schéma des réglages de grille.
 *
 * @internal
 */
export const gridSchema: z.ZodType<IGridSettings> = z.object({
  spacing: z.number().positive(),
  subdivisions: z.int().min(1),
});

/**
 * Schéma d'un document à la version courante (`SCHEMA_VERSION`) : pièces valides,
 * identifiants de pièces uniques, ancrages résolubles et sans cycle (mêmes règles que
 * `createDocument`). La validité géométrique reste l'affaire de `validateDocument`. Un
 * document d'une version antérieure passe d'abord par `migrateDocument` (voir
 * `parseShapeDocument`).
 *
 * @example
 * ```ts
 * const result = shapeDocumentSchema.safeParse(JSON.parse(text));
 * ```
 * @since 0.1.0
 */
export const shapeDocumentSchema: z.ZodType<IShapeDocument> = z
  .object({
    schemaVersion: z.literal(SCHEMA_VERSION),
    displayUnit: z.enum(ELengthUnit),
    parts: z.array(partSchema),
    grid: gridSchema,
    metadata: metadataSchema,
  })
  .superRefine((document, context) => {
    try {
      createDocument({ parts: document.parts });
    } catch (error) {
      context.addIssue({ code: "custom", message: (error as ShapeError).message, path: ["parts"] });
    }
  });
