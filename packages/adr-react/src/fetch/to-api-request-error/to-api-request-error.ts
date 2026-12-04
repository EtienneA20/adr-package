import { ApiRequestError, REQUEST_ID_HEADER, toApiError } from "@etiennea20/adr-misc/contract";
import { type AxiosResponse, isAxiosError } from "axios";

/**
 * Décode le corps d'une réponse d'erreur, quel que soit le `responseType` de la requête
 * (`json`, `text`, `blob` pour un téléchargement, `arraybuffer`).
 *
 * @param data - Corps reçu par Axios.
 * @returns Le corps décodé depuis JSON, ou la valeur d'origine si ce n'est pas du JSON.
 */
async function decodeBody(data: unknown): Promise<unknown> {
  let text: string | undefined;
  if (typeof data === "string") text = data;
  // Étiquette plutôt qu'`instanceof` : le tampon peut venir d'un autre contexte (iframe, worker).
  else if (Object.prototype.toString.call(data) === "[object ArrayBuffer]") {
    text = new TextDecoder().decode(data as ArrayBuffer);
  } else if (typeof Blob !== "undefined" && data instanceof Blob) text = await data.text();
  if (text === undefined) return data;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

/**
 * Convertit l'erreur d'une requête Axios en `ApiRequestError` (`@etiennea20/adr-misc/contract`)
 * dès que le serveur a répondu : le corps est normalisé par `toApiError` (format RFC 9457, ou
 * erreur générique déduite du statut), et l'identifiant de corrélation est lu dans le corps ou
 * l'en-tête `x-request-id`. L'erreur Axios d'origine reste dans `cause`.
 *
 * À utiliser quand l'intercepteur ({@link installApiErrorInterceptor}) ne convient pas
 * (appel isolé, client HTTP partagé). Toute autre valeur (erreur réseau sans réponse,
 * annulation, erreur non Axios) est renvoyée telle quelle. Le corps d'une requête de
 * téléchargement (`responseType: "blob"`) est lui aussi décodé.
 *
 * @param error - Valeur rejetée par Axios.
 * @returns Une `ApiRequestError`, ou `error` inchangée.
 * @example
 * ```ts
 * try {
 *   await api.get("/books/42");
 * } catch (caught) {
 *   const error = await toApiRequestError(caught);
 *   if (isApiRequestError(error) && error.status === 404) showNotFound();
 * }
 * ```
 * @since 0.3.0
 */
export async function toApiRequestError(error: unknown): Promise<unknown> {
  if (!isAxiosError(error) || !error.response) return error;
  const { status, data, headers } = error.response as AxiosResponse<unknown>;
  const header: unknown = (headers as Record<string, unknown>)[REQUEST_ID_HEADER];
  const requestId = typeof header === "string" && header !== "" ? header : undefined;
  const body = await decodeBody(data);
  return new ApiRequestError(toApiError(body, { status, requestId }), { cause: error });
}
