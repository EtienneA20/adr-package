import { z } from "zod";

import {
  createDocument,
  SCHEMA_VERSION,
  type IGridSettings,
  type IShapeDocument,
} from "../../document";
import type { ShapeError } from "../../errors";
import { ELengthUnit } from "../../units";
import { dimensionSchema } from "../dimension-schema";
import { materialSchema } from "../material-schema";
import { lengthSchema } from "../number-schemas";
import { metadataSchema, partSchema } from "../part-schema";
import { referenceImageSchema } from "../reference-image-schema";

/**
 * Schéma des réglages de grille.
 *
 * @internal
 */
export const gridSchema: z.ZodType<IGridSettings> = z.object({
  spacing: lengthSchema,
  subdivisions: z.int().min(1),
});

/**
 * Schéma d'un document à la version courante (`SCHEMA_VERSION`) : pièces valides,
 * identifiants uniques (pièces, cotes, calques, matériaux), ancrages résolubles et sans cycle,
 * cotes sur des pièces existantes (mêmes règles que `createDocument`). `dimensions`,
 * `references` et `materials` valent `[]` s'ils sont absents (documents antérieurs). La validité géométrique reste l'affaire de `validateDocument`. Un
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
    // Absents des documents de la phase 2 (D-024).
    dimensions: z.array(dimensionSchema).default([]),
    references: z.array(referenceImageSchema).default([]),
    // Absent des documents antérieurs aux matériaux (D-020, D-048).
    materials: z.array(materialSchema).default([]),
    metadata: metadataSchema,
  })
  .superRefine((document, context) => {
    // Une vérification par champ, pour situer le problème : pièces, cotes, calques, matériaux.
    const checks = [
      { field: "parts", options: { parts: document.parts } },
      { field: "dimensions", options: { parts: document.parts, dimensions: document.dimensions } },
      { field: "references", options: { references: document.references } },
      { field: "materials", options: { materials: document.materials } },
    ];
    for (const { field, options } of checks) {
      try {
        createDocument(options);
      } catch (error) {
        context.addIssue({ code: "custom", message: (error as ShapeError).message, path: [field] });
        return;
      }
    }
  });
