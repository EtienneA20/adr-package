import { z } from "zod";

import { EPlacementKind, type IPart, type Placement } from "../../document";
import type { IEdgeRange, INamedPoint, IPathLocation } from "../../path";
import { contourSchema, vec2Schema } from "../geometry-schemas";
import { partAppearanceSchema } from "../material-schema";
import { isWithinDepth, MAX_METADATA_DEPTH } from "../nesting-depth";
import { partVolumeSchema } from "../volume-schema";

/**
 * Schéma d'une position sur un tracé.
 *
 * @internal
 */
export const locationSchema: z.ZodType<IPathLocation> = z.object({
  anchorId: z.string().min(1),
  t: z.number().min(0).max(1),
});

/**
 * Schéma d'un point nommé.
 *
 * @internal
 */
export const namedPointSchema: z.ZodType<INamedPoint> = z.object({
  name: z.string().min(1),
  location: locationSchema,
});

/**
 * Schéma d'une plage de bord.
 *
 * @internal
 */
export const edgeRangeSchema: z.ZodType<IEdgeRange> = z.object({
  name: z.string().min(1),
  start: locationSchema,
  end: locationSchema,
});

/**
 * Schéma d'un placement, libre ou ancré.
 *
 * @internal
 */
export const placementSchema: z.ZodType<Placement> = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal(EPlacementKind.FREE),
    position: vec2Schema,
    rotation: z.number(),
    mirrored: z.boolean(),
  }),
  z.object({
    kind: z.literal(EPlacementKind.ANCHORED),
    targetPartId: z.string().min(1),
    targetPoint: z.string().min(1),
    point: z.string().min(1),
    rotation: z.number(),
    mirrored: z.boolean(),
  }),
]);

/**
 * Métadonnées libres (valeurs JSON).
 *
 * @internal
 */
export const metadataSchema = z
  .record(z.string(), z.unknown())
  .refine(
    (metadata) => isWithinDepth(metadata, MAX_METADATA_DEPTH),
    `Plus de ${String(MAX_METADATA_DEPTH)} niveaux d'imbrication.`,
  );

/**
 * Signale les noms répétés d'une liste de repères.
 *
 * @param marks - Repères.
 * @param field - Champ de la pièce (`namedPoints`, `edgeRanges`).
 * @param context - Contexte de l'analyse.
 */
function checkUniqueNames(
  marks: readonly { readonly name: string }[],
  field: string,
  context: z.core.$RefinementCtx,
): void {
  const seen = new Set<string>();
  marks.forEach(({ name }, index) => {
    if (seen.has(name)) {
      context.addIssue({
        code: "custom",
        message: `Nom « ${name} » répété.`,
        path: [field, index, "name"],
      });
    }
    seen.add(name);
  });
}

/**
 * Signale les positions de repères sur une ancre absente du contour.
 *
 * @param part - Pièce.
 * @param context - Contexte de l'analyse.
 */
function checkLocations(part: IPart, context: z.core.$RefinementCtx): void {
  const { outer, holes } = part.contour;
  const ids = new Set([outer, ...holes].flatMap(({ anchors }) => anchors.map(({ id }) => id)));
  const check = (location: IPathLocation, path: (string | number)[]) => {
    if (!ids.has(location.anchorId)) {
      context.addIssue({
        code: "custom",
        message: `Aucune ancre « ${location.anchorId} » dans le contour.`,
        path: [...path, "anchorId"],
      });
    }
  };
  part.namedPoints.forEach(({ location }, index) => {
    check(location, ["namedPoints", index, "location"]);
  });
  part.edgeRanges.forEach(({ start, end }, index) => {
    check(start, ["edgeRanges", index, "start"]);
    check(end, ["edgeRanges", index, "end"]);
  });
}

/**
 * Schéma d'une pièce : contour, repères aux noms uniques posés sur des ancres existantes,
 * placement, verrou (défaut `false`), métadonnées, volume et apparence facultatifs.
 *
 * @example
 * ```ts
 * const part = partSchema.parse(JSON.parse(clipboardText));
 * ```
 * @since 0.1.0
 */
export const partSchema: z.ZodType<IPart> = z
  .object({
    id: z.string().min(1),
    name: z.string(),
    contour: contourSchema,
    namedPoints: z.array(namedPointSchema),
    edgeRanges: z.array(edgeRangeSchema),
    placement: placementSchema,
    // Absent des documents de la phase 2 : non verrouillée.
    locked: z.boolean().default(false),
    metadata: metadataSchema,
    volume: partVolumeSchema.optional(),
    appearance: partAppearanceSchema.optional(),
  })
  .superRefine((part, context) => {
    checkUniqueNames(part.namedPoints, "namedPoints", context);
    checkUniqueNames(part.edgeRanges, "edgeRanges", context);
    checkLocations(part, context);
  });
