import { type ApiErrorIssue, isApiRequestError } from "@etiennea20/adr-misc/contract";
import type { FieldValues, Path, UseFormSetError } from "react-hook-form";

/**
 * Clé react-hook-form de l'erreur globale posée par {@link applyApiErrorToForm} :
 * `formState.errors.root?.server`.
 *
 * @example
 * ```ts
 * setError(SERVER_ERROR_KEY, { type: "server", message: "Service indisponible" });
 * ```
 * @since 0.3.0
 */
export const SERVER_ERROR_KEY = "root.server";

/**
 * Options de {@link applyApiErrorToForm}.
 *
 * @example
 * ```ts
 * const options: IApplyApiErrorOptions = { fields: ["title", "authorName"] };
 * ```
 * @since 0.3.0
 */
export interface IApplyApiErrorOptions {
  /**
   * Chemins des champs affichés par le formulaire (`"title"`, `"items.0.label"`). Un problème
   * sur un autre chemin rejoint l'erreur globale au lieu d'être posé sur un champ invisible.
   * Par défaut : tout chemin non vide est posé sur son champ.
   */
  fields?: readonly string[] | undefined;
  /** Donne le focus au premier champ en erreur. Par défaut `true`. */
  shouldFocus?: boolean | undefined;
}

/**
 * Texte d'un problème qui n'a pas de champ visible, préfixé par son chemin s'il en a un.
 *
 * @param issue - Problème de l'erreur d'API.
 * @returns Le texte à ajouter à l'erreur globale.
 */
function describeIssue(issue: ApiErrorIssue): string {
  return issue.path ? `${issue.path} : ${issue.message}` : issue.message;
}

/**
 * Reporte une erreur d'API sur un formulaire react-hook-form : chaque problème de
 * `errors[]` est posé sur son champ (`setError(path)`, le chemin pointé est celui de
 * react-hook-form), le reste devient l'erreur globale {@link SERVER_ERROR_KEY}.
 *
 * À appeler dans le `catch` d'une soumission (le composant `Form` le fait automatiquement).
 * L'erreur globale reçoit le détail (ou le titre) de l'erreur et les problèmes sans champ
 * visible ; elle n'est posée que si l'erreur n'a aucun problème de champ ou s'il en reste
 * d'inaffichables ; son identifiant de corrélation est dans `types.requestId` (affiché par
 * `FormErrorSummary`). Toute autre erreur qu'une `ApiRequestError` est ignorée : la fonction
 * renvoie alors `false` pour que l'appelant la traite (ou la relance).
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @param error - Erreur levée par la requête.
 * @param setError - Fonction `setError` du formulaire.
 * @param options - Champs visibles et focus.
 * @returns `true` si l'erreur était une erreur d'API et a été reportée sur le formulaire.
 * @example
 * ```ts
 * const onSubmit = async (values: IBookForm) => {
 *   try {
 *     await api.post("/books", values);
 *   } catch (error) {
 *     if (!applyApiErrorToForm(error, form.setError)) throw error;
 *   }
 * };
 * ```
 * @since 0.3.0
 */
export function applyApiErrorToForm<TValues extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<TValues>,
  options: IApplyApiErrorOptions = {},
): boolean {
  if (!isApiRequestError(error)) return false;
  const { fields, shouldFocus = true } = options;
  const isVisible = (path: string): boolean => path !== "" && (fields?.includes(path) ?? true);
  const fieldIssues = error.issues.filter((issue) => isVisible(issue.path));
  const otherIssues = error.issues.filter((issue) => !isVisible(issue.path));

  fieldIssues.forEach((issue, index) => {
    setError(
      issue.path as Path<TValues>,
      { type: issue.code ?? "server", message: issue.message },
      { shouldFocus: shouldFocus && index === 0 },
    );
  });
  if (fieldIssues.length === 0 || otherIssues.length > 0) {
    const summary = error.problem.detail ?? error.problem.title;
    setError(SERVER_ERROR_KEY, {
      type: error.code,
      message: [summary, ...otherIssues.map(describeIssue)].join("\n"),
      ...(error.requestId === undefined ? {} : { types: { requestId: error.requestId } }),
    });
  }
  return true;
}
