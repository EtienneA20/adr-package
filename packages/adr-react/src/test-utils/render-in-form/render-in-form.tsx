import { render, type RenderResult } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import type { ReactElement, ReactNode } from "react";
import { type DefaultValues, type FieldValues, useForm, type UseFormReturn } from "react-hook-form";
import { vi } from "vitest";

import {
  RHFForm,
  type IRHFFormProps,
  type IStandardSchema,
  standardSchemaResolver,
  RHFSubmitButton,
} from "../../form-core";

/**
 * Options de {@link renderInForm}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @internal
 */
export interface IRenderInFormOptions<TValues extends FieldValues> {
  /** Valeurs initiales. */
  defaultValues: DefaultValues<TValues>;
  /** Schéma de validation facultatif. */
  schema?: IStandardSchema<TValues, unknown> | undefined;
  /** Soumission ; par défaut une fonction espionne qui réussit. */
  onSubmit?: ((values: unknown) => unknown) | undefined;
  /** Autres props du formulaire (`mode`, `fieldDefaults`, `draft`, `onSuccess`…). */
  formProps?: Partial<Omit<IRHFFormProps<TValues, unknown>, "form" | "onSubmit" | "children">>;
}

/**
 * Résultat de {@link renderInForm}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @internal
 */
export interface IRenderInFormResult<TValues extends FieldValues> extends RenderResult {
  /** Utilisateur simulé. */
  user: ReturnType<typeof userEvent.setup>;
  /** Formulaire, pour lire ses valeurs et son état. */
  form: () => UseFormReturn<TValues, unknown, unknown>;
  /** Fonction de soumission (espionne par défaut). */
  onSubmit: (values: unknown) => unknown;
}

/**
 * Rend des champs dans un vrai `RHFForm` (react-hook-form et thème par défaut), suivis d'un
 * bouton « Envoyer ». Réservé aux tests.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @param ui - Champs à rendre.
 * @param options - Valeurs initiales, schéma et soumission.
 * @returns Le rendu, l'utilisateur simulé et l'accès au formulaire.
 * @internal
 */
export function renderInForm<TValues extends FieldValues>(
  ui: ReactNode,
  options: IRenderInFormOptions<TValues>,
): IRenderInFormResult<TValues> {
  const onSubmit = options.onSubmit ?? vi.fn();
  let current: UseFormReturn<TValues, unknown, unknown> | undefined;

  function Harness(): ReactElement {
    const form = useForm<TValues, unknown, unknown>({
      defaultValues: options.defaultValues,
      resolver: options.schema ? standardSchemaResolver(options.schema) : undefined,
    });
    current = form;
    return (
      <RHFForm form={form} onSubmit={onSubmit} label="Formulaire de test" {...options.formProps}>
        {ui}
        <RHFSubmitButton>Envoyer</RHFSubmitButton>
      </RHFForm>
    );
  }

  const user = userEvent.setup();
  const result = render(<Harness />);
  return {
    ...result,
    user,
    onSubmit,
    form: () => {
      if (!current) throw new Error("Formulaire non rendu");
      return current;
    },
  };
}
