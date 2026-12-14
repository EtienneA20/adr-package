import { applyCommand, EShapeCommandType } from "../../command";
import type { IConfiguratorStep } from "../../configurator";
import { createContour, createRectanglePath } from "../../create";
import { createDocument, createPart, findPart, type IShapeDocument } from "../../document";
import { pathBounds } from "../../measure";
import { vec2 } from "../../vector";
import { sequentialIds } from "../path-arbitraries";

/**
 * Document de configurateur : une plaque (100 × 60 mm) et un pied (20 × 10 mm).
 *
 * @returns Le document.
 * @internal
 */
export function configuredDocument(): IShapeDocument {
  const rectangle = (width: number, height: number, prefix: string) =>
    createContour(
      createRectanglePath(vec2(0, 0), width, height, { createId: sequentialIds(prefix) }),
    );
  return createDocument({
    parts: [
      createPart(rectangle(100, 60, "p"), { id: "plaque", name: "Plaque" }),
      createPart(rectangle(20, 10, "q"), { id: "pied", name: "Pied" }),
    ],
  });
}

/**
 * Plaque redimensionnée en largeur.
 *
 * @param document - Document de {@link configuredDocument}.
 * @param width - Largeur (mm).
 * @returns Le document.
 * @internal
 */
export function withWidth(document: IShapeDocument, width: number): IShapeDocument {
  const contour = createContour(
    createRectanglePath(vec2(0, 0), width, 60, { createId: sequentialIds("p") }),
  );
  return applyCommand(document, { type: EShapeCommandType.SET_CONTOUR, partId: "plaque", contour })
    .document;
}

/**
 * Métadonnées du document remplacées.
 *
 * @param document - Document.
 * @param metadata - Métadonnées.
 * @returns Le document.
 * @internal
 */
export function withMetadata(
  document: IShapeDocument,
  metadata: Readonly<Record<string, unknown>>,
): IShapeDocument {
  return applyCommand(document, { type: EShapeCommandType.SET_DOCUMENT_METADATA, metadata })
    .document;
}

/**
 * Étapes de test : `forme` (plaque d'au moins 50 mm), `finition` (métadonnée `finition`
 * choisie) et `pied` (affichée si la métadonnée `pied` est vraie).
 *
 * @internal
 */
export const STEPS: readonly IConfiguratorStep[] = [
  {
    id: "forme",
    title: "Forme",
    partIds: ["plaque"],
    validate: (document) => {
      const bounds = pathBounds(findPart(document, "plaque").contour.outer);
      return bounds.maxX - bounds.minX < 50 ? [{ message: "Largeur minimale : 50 mm." }] : [];
    },
  },
  {
    id: "finition",
    title: "Finition",
    select: (document) => document.metadata.finition,
    validate: (document) =>
      typeof document.metadata.finition === "string"
        ? []
        : [{ message: "Choisissez une finition." }],
  },
  {
    id: "pied",
    title: "Pied",
    partIds: ["pied"],
    isVisible: (document) => document.metadata.pied === true,
  },
];
