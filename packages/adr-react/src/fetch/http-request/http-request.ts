import { toError } from "@etiennea20/adr-misc";
import type { AxiosResponse } from "axios";

import { toApiRequestError } from "../to-api-request-error";

/**
 * Exécute une requête Axios et renvoie son corps, validé par `parse` s'il est fourni. Une
 * réponse d'erreur devient une `ApiRequestError` : les hooks n'ont pas besoin de l'intercepteur.
 *
 * @typeParam T - Type du corps renvoyé.
 * @param request - Requête à exécuter.
 * @param parse - Validation du corps (par exemple `schema.parse`).
 * @returns Le corps de la réponse.
 * @throws {@link ApiRequestError} Pour une réponse d'erreur du serveur ; l'erreur d'origine sinon.
 * @internal
 */
export async function httpRequest<T>(
  request: () => Promise<AxiosResponse<unknown>>,
  parse?: (data: unknown) => T,
): Promise<T> {
  let response: AxiosResponse<unknown>;
  try {
    response = await request();
  } catch (error) {
    throw toError(await toApiRequestError(error));
  }
  return parse ? parse(response.data) : (response.data as T);
}
