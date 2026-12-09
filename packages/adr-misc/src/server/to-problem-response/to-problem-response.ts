import {
  API_ERROR_CONTENT_TYPE,
  type ApiError,
  EApiErrorCode,
  isApiRequestError,
  REQUEST_ID_HEADER,
} from "../../contract";
import { getRequestId } from "../get-request-id";

/**
 * Options de {@link toProblemResponse}.
 *
 * @example
 * ```ts
 * const options: IProblemResponseOptions = { request };
 * ```
 * @since 0.6.0
 */
export interface IProblemResponseOptions {
  /** Requête d'origine : fournit `instance` (chemin, sans paramètres) et l'identifiant. */
  request?: Request | undefined;
  /** Identifiant de corrélation. Par défaut : celui de `request` (`getRequestId`). */
  requestId?: string | undefined;
}

/** Problème renvoyé à la place d'une erreur inattendue : rien de son message ne fuit. */
const UNEXPECTED_PROBLEM: ApiError = {
  type: "about:blank",
  title: "Erreur inattendue du serveur",
  status: 500,
  code: EApiErrorCode.INTERNAL_ERROR,
};

/**
 * Convertit une erreur en réponse `application/problem+json` (RFC 9457, format du contrat) :
 * une `ApiRequestError` garde son statut, son code et ses problèmes par champ ; toute autre
 * erreur devient une 500 `INTERNAL_ERROR` dont le message est masqué. La réponse porte l'en-tête
 * `x-request-id` et le corps `requestId` et `instance` (chemin de la requête).
 *
 * À utiliser hors de `withApiHandler` (middleware, gestionnaire d'erreurs d'un framework) ;
 * `withApiHandler` l'appelle déjà.
 *
 * @param error - Erreur levée.
 * @param options - Requête d'origine et identifiant.
 * @returns La réponse d'erreur.
 * @example
 * ```ts
 * app.onError((error, context) => toProblemResponse(error, { request: context.req.raw }));
 * ```
 * @since 0.6.0
 */
export function toProblemResponse(error: unknown, options: IProblemResponseOptions = {}): Response {
  const { request } = options;
  const problem = isApiRequestError(error) ? error.problem : UNEXPECTED_PROBLEM;
  const requestId =
    options.requestId ?? (request ? getRequestId(request) : undefined) ?? problem.requestId;
  const instance = request ? new URL(request.url).pathname : problem.instance;
  const body: ApiError = {
    ...problem,
    ...(instance === undefined ? {} : { instance }),
    ...(requestId === undefined ? {} : { requestId }),
  };
  const headers: Record<string, string> = { "content-type": API_ERROR_CONTENT_TYPE };
  if (requestId !== undefined) headers[REQUEST_ID_HEADER] = requestId;
  return new Response(JSON.stringify(body), { status: body.status, headers });
}
