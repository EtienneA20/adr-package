import { type ApiRequestError, EApiErrorCode } from "../../contract";
import { createApiError } from "../create-api-error";

/**
 * Crée l'erreur 404 `NOT_FOUND` d'une ressource absente, titrée « Tâche introuvable. » pour `notFoundError("Tâche")`.
 *
 * À lever quand l'identifiant d'une route ne correspond à aucune entité (ou à une entité que le
 * sujet n'a pas le droit de voir : ne pas révéler son existence).
 *
 * @param resource - Nom de la ressource, avec sa majuscule (`"Tâche"`, `"Livre"`).
 * @param detail - Explication facultative.
 * @returns L'erreur, à lever.
 * @example
 * ```ts
 * const todo = await db.query.todos.findFirst({ where: eq(todos.id, id) });
 * if (!todo) throw notFoundError("Tâche");
 * ```
 * @since 0.6.0
 */
export function notFoundError(resource: string, detail?: string): ApiRequestError {
  return createApiError(404, EApiErrorCode.NOT_FOUND, `${resource} introuvable.`, { detail });
}
