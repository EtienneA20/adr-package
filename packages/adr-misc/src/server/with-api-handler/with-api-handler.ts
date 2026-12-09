import { isApiRequestError, REQUEST_ID_HEADER } from "../../contract";
import { getRequestId } from "../get-request-id";
import { toProblemResponse } from "../to-problem-response";

/**
 * Contexte passé à `onUnexpectedError`.
 *
 * @example
 * ```ts
 * const context: IUnexpectedErrorContext = { request, requestId: "req-42" };
 * ```
 * @since 0.6.0
 */
export interface IUnexpectedErrorContext {
  /** Requête en cours. */
  request: Request;
  /** Identifiant de corrélation, renvoyé au client. */
  requestId: string;
}

/**
 * Options de {@link withApiHandler}.
 *
 * @example
 * ```ts
 * const options: IApiHandlerOptions = { onUnexpectedError: (error, { requestId }) => logger.error(error, { requestId }) };
 * ```
 * @since 0.6.0
 */
export interface IApiHandlerOptions {
  /**
   * Appelé avec toute erreur qui n'est pas une `ApiRequestError` (bug, base indisponible), avant
   * l'envoi de la 500 masquée. Par défaut : `console.error` avec l'identifiant de la requête.
   */
  onUnexpectedError?: ((error: unknown, context: IUnexpectedErrorContext) => void) | undefined;
}

/**
 * Journalisation par défaut d'une erreur inattendue (la console existe partout : navigateur,
 * Node, edge), lue à chaque appel pour rester remplaçable dans les tests.
 *
 * @param error - Erreur inattendue.
 * @param context - Requête et identifiant.
 */
function logUnexpectedError(error: unknown, context: IUnexpectedErrorContext): void {
  const { console } = globalThis as { console?: { error: (...data: unknown[]) => void } };
  console?.error(`[${context.requestId}] Erreur inattendue`, error);
}

/**
 * Pose l'identifiant sur une réponse réussie. Une réponse aux en-têtes immuables (renvoyée
 * telle quelle par `fetch`) est laissée intacte.
 *
 * @param response - Réponse de la route.
 * @param requestId - Identifiant de corrélation.
 */
function setRequestIdHeader(response: Response, requestId: string): void {
  try {
    if (!response.headers.has(REQUEST_ID_HEADER)) {
      response.headers.set(REQUEST_ID_HEADER, requestId);
    }
  } catch {
    // En-têtes immuables : la réponse est renvoyée sans l'identifiant.
  }
}

/**
 * Enveloppe une route HTTP à l'API Fetch standard (Route Handler Next.js, Hono, Remix, Bun,
 * Deno) : pose l'identifiant de corrélation (`x-request-id` reçu ou généré) sur la réponse,
 * convertit toute `ApiRequestError` levée en réponse `application/problem+json`, et masque les
 * erreurs inattendues en 500 `INTERNAL_ERROR` après les avoir signalées à `onUnexpectedError`.
 *
 * À utiliser sur chaque route d'une API qui suit le format d'erreur du contrat : la route lève
 * `notFoundError`, `validationError`… (ou les laisse lever par `parseJsonBody` et
 * `parseListQuery`) au lieu de construire ses réponses d'erreur. La signature de la route est
 * conservée (requête typée, contexte des paramètres).
 *
 * @typeParam TRequest - Type de la requête (`Request`, `NextRequest`…).
 * @typeParam TContext - Second argument de la route (`{ params }` avec Next.js).
 * @param handler - Route à envelopper.
 * @param options - Journalisation des erreurs inattendues.
 * @returns La route enveloppée, qui renvoie toujours une réponse.
 * @example
 * ```ts
 * export const GET = withApiHandler(async (request: NextRequest, { params }: IRouteContext) => {
 *   const todo = await findTodo((await params).id);
 *   if (!todo) throw notFoundError("Tâche");
 *   return Response.json(todo);
 * });
 * ```
 * @since 0.6.0
 */
export function withApiHandler<TRequest extends Request, TContext = unknown>(
  handler: (request: TRequest, context: TContext) => Response | Promise<Response>,
  options: IApiHandlerOptions = {},
): (request: TRequest, context: TContext) => Promise<Response> {
  const onUnexpectedError = options.onUnexpectedError ?? logUnexpectedError;
  return async (request, context) => {
    const requestId = getRequestId(request);
    try {
      const response = await handler(request, context);
      setRequestIdHeader(response, requestId);
      return response;
    } catch (error) {
      if (!isApiRequestError(error)) onUnexpectedError(error, { request, requestId });
      return toProblemResponse(error, { request, requestId });
    }
  };
}
