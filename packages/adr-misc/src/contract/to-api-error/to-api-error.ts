import { type ApiError, apiErrorSchema } from "../api-error";
import { EApiErrorCode } from "../api-error-code";

/**
 * Nom de l'en-tête HTTP qui porte l'identifiant de corrélation d'une requête (envoyé par le
 * client ou généré par le serveur, et toujours renvoyé dans la réponse).
 *
 * À utiliser côté front pour lire l'identifiant d'une réponse d'erreur quand le corps ne le
 * contient pas (réponse d'un proxy, corps illisible).
 *
 * @example
 * ```ts
 * const requestId = response.headers.get(REQUEST_ID_HEADER) ?? undefined;
 * ```
 * @since 0.5.0
 */
export const REQUEST_ID_HEADER = "x-request-id";

/**
 * Contexte HTTP d'une réponse d'erreur, utilisé par {@link toApiError} quand le corps n'est
 * pas une erreur d'API normalisée.
 *
 * @example
 * ```ts
 * const context: IApiErrorContext = { status: 502, requestId: "req-42" };
 * ```
 * @since 0.5.0
 */
export interface IApiErrorContext {
  /** Statut HTTP de la réponse. */
  status: number;
  /** Identifiant de corrélation lu dans l'en-tête {@link REQUEST_ID_HEADER}, s'il existe. */
  requestId?: string | undefined;
}

/** Code et titre par défaut d'un statut HTTP, quand le corps de la réponse est inexploitable. */
const STATUS_FALLBACKS: Readonly<Record<number, readonly [EApiErrorCode, string]>> = {
  400: [EApiErrorCode.BAD_REQUEST, "Requête invalide"],
  401: [EApiErrorCode.UNAUTHENTICATED, "Authentification requise"],
  403: [EApiErrorCode.FORBIDDEN, "Accès refusé"],
  404: [EApiErrorCode.NOT_FOUND, "Ressource introuvable"],
  409: [EApiErrorCode.CONFLICT, "Conflit avec l'état de la ressource"],
};

const INTERNAL_FALLBACK = [EApiErrorCode.INTERNAL_ERROR, "Erreur inattendue du serveur"] as const;
const CLIENT_FALLBACK = [EApiErrorCode.BAD_REQUEST, "Requête refusée"] as const;

/**
 * Code et titre de repli d'un statut : connus pour les statuts usuels, génériques sinon.
 *
 * @param status - Statut HTTP (déjà ramené entre 100 et 599).
 * @returns Le code et le titre.
 */
function fallbackOf(status: number): readonly [string, string] {
  return STATUS_FALLBACKS[status] ?? (status < 500 ? CLIENT_FALLBACK : INTERNAL_FALLBACK);
}

/**
 * Normalise le corps d'une réponse d'erreur HTTP en {@link ApiError}.
 *
 * À utiliser dans la couche fetch du front : un corps conforme à `apiErrorSchema` est renvoyé
 * tel quel (complété par l'identifiant de corrélation de l'en-tête s'il manque) ; sinon (page
 * HTML d'un proxy, corps vide, format inconnu), une erreur générique est construite à partir du
 * statut, avec un code stable (`NOT_FOUND` pour 404, `INTERNAL_ERROR` pour 5xx…) et un titre en
 * français. Un statut hors de 100 à 599 est traité comme 500.
 *
 * @param body - Corps de la réponse, déjà décodé depuis JSON (ou toute autre valeur).
 * @param context - Statut HTTP et identifiant de corrélation lu dans les en-têtes.
 * @returns Le corps normalisé, toujours valide pour `apiErrorSchema`.
 * @example
 * ```ts
 * toApiError("<html>Bad Gateway</html>", { status: 502, requestId: "req-42" });
 * // { type: "about:blank", title: "Erreur inattendue du serveur", status: 502,
 * //   code: "INTERNAL_ERROR", requestId: "req-42" }
 * ```
 * @since 0.5.0
 */
export function toApiError(body: unknown, context: IApiErrorContext): ApiError {
  const parsed = apiErrorSchema.safeParse(body);
  if (parsed.success) {
    const requestId = parsed.data.requestId ?? context.requestId;
    return requestId === undefined ? parsed.data : { ...parsed.data, requestId };
  }
  const { status: rawStatus, requestId } = context;
  const status =
    Number.isInteger(rawStatus) && rawStatus >= 100 && rawStatus <= 599 ? rawStatus : 500;
  const [code, title] = fallbackOf(status);
  return {
    type: "about:blank",
    title,
    status,
    code,
    ...(requestId === undefined ? {} : { requestId }),
  };
}
