import { type ApiErrorIssue, ApiRequestError } from "../../contract";

/**
 * Options de {@link createApiError}.
 *
 * @example
 * ```ts
 * const options: ICreateApiErrorOptions = { detail: "Le titre « Dune » existe déjà." };
 * ```
 * @since 0.6.0
 */
export interface ICreateApiErrorOptions {
  /** Explication propre à cette occurrence, affichée sous le titre. */
  detail?: string | undefined;
  /** Problèmes par champ (`path` joint par des points), posés sur le formulaire par le front. */
  errors?: readonly ApiErrorIssue[] | undefined;
  /** URI qui identifie le type de problème (RFC 9457). Par défaut `about:blank`. */
  type?: string | undefined;
}

/**
 * Crée une erreur d'API (`ApiRequestError`, format RFC 9457 du contrat) à lever depuis une
 * route : `withApiHandler` la convertit en réponse `application/problem+json` avec ce statut.
 *
 * À utiliser pour une erreur métier attendue (conflit, droit refusé, état invalide). Pour les
 * cas courants, préférer `notFoundError`, `validationError` et `invalidQueryError`. Une erreur
 * qui n'est pas une `ApiRequestError` devient une 500 au message masqué.
 *
 * @param status - Statut HTTP (400 à 599).
 * @param code - Code stable lu par le front (`EApiErrorCode` ou code métier).
 * @param title - Résumé lisible, en français.
 * @param options - Détail, problèmes par champ et type.
 * @returns L'erreur, à lever.
 * @throws {@link RangeError} Si `status` n'est pas un entier de 400 à 599.
 * @example
 * ```ts
 * throw createApiError(409, EApiErrorCode.CONFLICT, "Ce titre existe déjà.", {
 *   errors: [{ path: "title", message: "Ce titre existe déjà." }],
 * });
 * ```
 * @since 0.6.0
 */
export function createApiError(
  status: number,
  code: string,
  title: string,
  options: ICreateApiErrorOptions = {},
): ApiRequestError {
  if (!Number.isInteger(status) || status < 400 || status > 599) {
    throw new RangeError(`Statut d'erreur invalide : ${String(status)} (400 à 599 attendu).`);
  }
  const { detail, errors, type = "about:blank" } = options;
  return new ApiRequestError({
    type,
    title,
    status,
    code,
    ...(detail === undefined ? {} : { detail }),
    ...(errors === undefined ? {} : { errors: [...errors] }),
  });
}
