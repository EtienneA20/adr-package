import type { FieldErrors, FieldValues, Resolver } from "react-hook-form";

/**
 * Problème renvoyé par un schéma Standard Schema.
 *
 * @example
 * ```ts
 * const issue: IStandardSchemaIssue = { message: "Champ requis", path: ["title"] };
 * ```
 * @since 0.3.0
 */
export interface IStandardSchemaIssue {
  /** Message lisible du problème. */
  readonly message: string;
  /** Chemin de la valeur en cause (clés ou segments `{ key }`), absent pour la racine. */
  readonly path?: readonly (PropertyKey | { readonly key: PropertyKey })[] | undefined;
}

/** Résultat de la validation d'un schéma Standard Schema. */
type StandardSchemaResult<TOutput> =
  | { readonly value: TOutput; readonly issues?: undefined }
  | { readonly issues: readonly IStandardSchemaIssue[] };

/**
 * Schéma conforme à la spécification Standard Schema v1 (zod ≥ 3.24, valibot, arktype…) : seule
 * la partie utilisée par {@link standardSchemaResolver} est décrite.
 *
 * @typeParam TInput - Valeurs acceptées par le schéma (valeurs du formulaire).
 * @typeParam TOutput - Valeurs produites après validation et transformation.
 * @example
 * ```ts
 * const schema: IStandardSchema<{ title: string }> = z.object({ title: z.string() });
 * ```
 * @since 0.3.0
 */
export interface IStandardSchema<TInput, TOutput = TInput> {
  /** Interface Standard Schema exposée par la bibliothèque de validation. */
  readonly "~standard": {
    readonly version: 1;
    readonly vendor: string;
    readonly validate: (
      value: unknown,
    ) => StandardSchemaResult<TOutput> | Promise<StandardSchemaResult<TOutput>>;
    readonly types?: { readonly input: TInput; readonly output: TOutput } | undefined;
  };
}

/**
 * Pose une erreur dans l'arbre d'erreurs de react-hook-form (tableaux pour les index
 * numériques), sans écraser la première erreur d'un même chemin.
 *
 * @param errors - Arbre d'erreurs, complété sur place.
 * @param keys - Chemin de l'erreur.
 * @param message - Message de l'erreur.
 */
function setError(
  errors: Record<string, unknown>,
  keys: readonly PropertyKey[],
  message: string,
): void {
  let node: Record<PropertyKey, unknown> = errors;
  keys.forEach((key, index) => {
    const isLast = index === keys.length - 1;
    if (isLast) {
      node[key] ??= { type: "validation", message };
      return;
    }
    node[key] ??= typeof keys[index + 1] === "number" ? [] : {};
    node = node[key] as Record<PropertyKey, unknown>;
  });
}

/**
 * Chemin d'un problème sous forme de clés simples (`["items", 0, "title"]`).
 *
 * @param issue - Problème du schéma.
 * @returns Les clés ; `["root"]` pour un problème sans chemin (erreur globale du formulaire).
 */
function keysOf(issue: IStandardSchemaIssue): PropertyKey[] {
  const keys = (issue.path ?? []).map((segment) =>
    typeof segment === "object" ? segment.key : segment,
  );
  return keys.length > 0 ? keys : ["root"];
}

/**
 * Crée un résolveur react-hook-form à partir d'un schéma Standard Schema (zod 4, valibot,
 * arktype…), sans dépendre de `@hookform/resolvers`.
 *
 * À passer à `useForm({ resolver })` : le schéma partagé avec le back (le même `zod` que
 * `ValidBody` d'adr-nest) valide le formulaire côté client, et les valeurs transformées par le
 * schéma sont celles reçues par `onSubmit`. Chaque problème est posé sur son champ (le premier
 * par champ) ; un problème sans chemin devient l'erreur globale `errors.root`.
 *
 * @typeParam TInput - Valeurs du formulaire (entrée du schéma).
 * @typeParam TOutput - Valeurs transmises à la soumission (sortie du schéma).
 * @param schema - Schéma de validation.
 * @returns Le résolveur.
 * @example
 * ```ts
 * const form = useForm({
 *   resolver: standardSchemaResolver(createBookSchema),
 *   defaultValues: { title: "", authorName: "", publishedAt: "" },
 * });
 * ```
 * @since 0.3.0
 */
export function standardSchemaResolver<TInput extends FieldValues, TOutput = TInput>(
  schema: IStandardSchema<TInput, TOutput>,
): Resolver<TInput, unknown, TOutput> {
  return async (values) => {
    const result = await schema["~standard"].validate(values);
    if (!result.issues) return { values: result.value, errors: {} };
    const errors: Record<string, unknown> = {};
    for (const issue of result.issues) setError(errors, keysOf(issue), issue.message);
    return { values: {}, errors: errors as FieldErrors<TInput> };
  };
}
