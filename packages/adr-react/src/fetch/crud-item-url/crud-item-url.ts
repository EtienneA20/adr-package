import type { CrudId } from "../../crud";

/**
 * URL d'une entité d'une ressource REST : l'identifiant est encodé, pour qu'un identifiant
 * contenant `/`, un espace ou `?` reste un seul segment.
 *
 * @param resourceUrl - URL de la collection.
 * @param id - Identifiant.
 * @returns L'URL de l'entité.
 * @internal
 */
export function crudItemUrl(resourceUrl: string, id: CrudId): string {
  return `${resourceUrl}/${encodeURIComponent(String(id))}`;
}
