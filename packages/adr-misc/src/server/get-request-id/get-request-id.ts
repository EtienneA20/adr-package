import { REQUEST_ID_HEADER } from "../../contract";
import { createUuid } from "../../random";

// Identifiant accepté depuis le client : court et sans caractère de contrôle, pour qu'il ne
// puisse ni injecter de fausses lignes de journal ni gonfler les journaux (comme adr-nest).
const ACCEPTED_REQUEST_ID = /^[\w.:-]{1,128}$/;

const requestIds = new WeakMap<Request, string>();

/**
 * Renvoie l'identifiant de corrélation d'une requête : l'en-tête `x-request-id` reçu s'il est
 * valide (1 à 128 caractères parmi lettres, chiffres, `_`, `.`, `:` et `-`), sinon un UUID
 * généré. Le même identifiant est renvoyé à chaque appel pour la même requête.
 *
 * À utiliser dans une route enveloppée par `withApiHandler` pour journaliser avec le même
 * identifiant que celui renvoyé au client (en-tête de la réponse et `requestId` des erreurs).
 *
 * @param request - Requête reçue.
 * @returns L'identifiant de la requête.
 * @example
 * ```ts
 * logger.info("Tâche créée", { requestId: getRequestId(request), id: todo.id });
 * ```
 * @since 0.6.0
 */
export function getRequestId(request: Request): string {
  let id = requestIds.get(request);
  if (id === undefined) {
    const header = request.headers.get(REQUEST_ID_HEADER);
    id = header !== null && ACCEPTED_REQUEST_ID.test(header) ? header : createUuid();
    requestIds.set(request, id);
  }
  return id;
}
