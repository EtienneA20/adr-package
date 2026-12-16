import { resolvePlacements, type IDocumentIssue, type IShapeDocument } from "../../document";
import { EShapeErrorCode, ShapeError } from "../../errors";
import type { IDocumentMesh, IPartMesh } from "../../mesh-data";
import { IDENTITY_MATRIX, type IMatrix2D } from "../../transform";
import type { IValidationIssue } from "../../validate";
import type { IMeshOptions } from "../mesh-options";
import { meshPart } from "../mesh-part";

/** Erreurs d'une pièce rangées dans `issues` au lieu d'interrompre le maillage du document. */
const PART_ERRORS: ReadonlySet<string> = new Set([
  EShapeErrorCode.INVALID_PATH,
  EShapeErrorCode.INVALID_VOLUME,
]);

/**
 * Placements résolus du document, ou aucun si un ancrage est impossible (les pièces restent
 * alors dans leur repère : `validateDocument` signale déjà le placement).
 *
 * @param document - Document.
 * @returns Les matrices par pièce.
 */
function placementsOf(document: IShapeDocument): ReadonlyMap<string, IMatrix2D> {
  try {
    return resolvePlacements(document);
  } catch {
    return new Map();
  }
}

/**
 * Maille toutes les pièces d'un document, chacune dans son repère local avec la matrice de
 * son placement. Une pièce dont le contour ou le volume est invalide n'est pas maillée : ses
 * problèmes rejoignent `issues`, rattachés à la pièce. Un placement impossible laisse les
 * pièces à l'identité.
 *
 * À utiliser pour l'aperçu 3D d'un document en cours d'édition, qui ne doit jamais lever.
 *
 * @param document - Document.
 * @param options - Réglages du maillage, communs à toutes les pièces.
 * @returns Les pièces maillées et les problèmes des autres.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si un réglage est hors de son domaine ou si une
 * pièce dépasse `maxVertices` sommets.
 * @example
 * ```ts
 * const { parts, issues } = meshDocument(document, { tolerance: 0.2 });
 * const merged = mergeDocumentMesh({ parts, issues });
 * ```
 * @since 0.1.0
 */
export function meshDocument(document: IShapeDocument, options: IMeshOptions = {}): IDocumentMesh {
  const placements = placementsOf(document);
  const parts: IPartMesh[] = [];
  const issues: IDocumentIssue[] = [];
  for (const part of document.parts) {
    try {
      const mesh = meshPart(part, options);
      parts.push({ partId: part.id, mesh, matrix: placements.get(part.id) ?? IDENTITY_MATRIX });
    } catch (error) {
      if (!(error instanceof ShapeError) || !PART_ERRORS.has(error.code)) throw error;
      const partIssues = error.details.issues as readonly IValidationIssue[];
      issues.push(...partIssues.map((issue) => ({ ...issue, partId: part.id })));
    }
  }
  return { parts, issues };
}
