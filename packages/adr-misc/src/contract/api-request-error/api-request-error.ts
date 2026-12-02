import type { ApiError, ApiErrorIssue } from "../api-error";

/**
 * Erreur levée côté front quand une requête HTTP échoue avec une réponse d'erreur d'API : elle
 * porte le corps normalisé (RFC 9457 étendu, voir `apiErrorSchema`).
 *
 * À utiliser dans la couche fetch (intercepteur Axios, `fetch` maison) pour que le reste de
 * l'application reçoive toujours une erreur typée : statut, code stable, problèmes par champ
 * (à relier à `setError` de react-hook-form) et identifiant de corrélation à montrer au support.
 * Le message est le `detail` du problème, ou son `title` à défaut.
 *
 * @example
 * ```ts
 * const error = new ApiRequestError(toApiError(body, { status: 409 }));
 * error.code; // "CONFLICT"
 * ```
 * @since 0.5.0
 */
export class ApiRequestError extends Error {
  /** Nom de l'erreur, aussi utilisé par {@link isApiRequestError} entre deux copies du module. */
  override readonly name = "ApiRequestError";

  /** Corps normalisé de la réponse d'erreur. */
  readonly problem: ApiError;

  /** Statut HTTP de la réponse. */
  readonly status: number;

  /** Code stable de l'erreur (voir `EApiErrorCode`). */
  readonly code: string;

  /** Identifiant de corrélation de la requête, à communiquer au support. */
  readonly requestId: string | undefined;

  /** Problèmes par champ (vide si la réponse n'en contient pas). */
  readonly issues: readonly ApiErrorIssue[];

  /**
   * Crée l'erreur à partir du corps normalisé d'une réponse d'erreur.
   *
   * @param problem - Corps de la réponse, déjà normalisé (voir `toApiError`).
   * @param options - Options standard d'une erreur (`cause` : erreur d'origine, par exemple
   *   l'erreur Axios).
   */
  constructor(problem: ApiError, options?: ErrorOptions) {
    super(problem.detail ?? problem.title, options);
    this.problem = problem;
    this.status = problem.status;
    this.code = problem.code;
    this.requestId = problem.requestId;
    this.issues = problem.errors ?? [];
  }
}

/**
 * Indique si une valeur est une {@link ApiRequestError}.
 *
 * À préférer à `instanceof` : la vérification reconnaît aussi une erreur créée par une autre
 * copie du module (build ESM et CommonJS chargés ensemble, package dupliqué).
 *
 * @param value - Valeur à tester (typiquement l'erreur d'un `catch` ou d'une requête).
 * @returns `true` si la valeur est une erreur d'API normalisée.
 * @example
 * ```ts
 * if (isApiRequestError(error) && error.status === 404) showNotFound();
 * ```
 * @since 0.5.0
 */
export function isApiRequestError(value: unknown): value is ApiRequestError {
  if (value instanceof ApiRequestError) return true;
  return (
    value instanceof Error &&
    value.name === "ApiRequestError" &&
    typeof (value as Partial<ApiRequestError>).problem === "object"
  );
}
