import { Button, type ButtonProps } from "@mui/material";
import type { ReactElement } from "react";
import { useFormState } from "react-hook-form";

/**
 * Props de {@link SubmitButton} : celles du `Button` de MUI, sauf `type` (toujours `submit`).
 *
 * @example
 * ```tsx
 * const props: ISubmitButtonProps = { children: "Créer le livre", disableWhenPristine: true };
 * ```
 * @since 0.3.0
 */
export interface ISubmitButtonProps extends Omit<ButtonProps, "type"> {
  /** Libellé du bouton. Par défaut : « Enregistrer ». */
  children?: ButtonProps["children"];
  /** Désactive le bouton tant que le formulaire n'a pas été modifié. Par défaut `false`. */
  disableWhenPristine?: boolean | undefined;
}

/**
 * Bouton de soumission du formulaire englobant : action principale (aplat d'accent), indicateur
 * de chargement et désactivation pendant l'envoi, pour éviter une double soumission.
 *
 * À placer dans un `Form` (ou un `FormProvider`), en général dans `FormActions`. Un seul bouton
 * principal par formulaire.
 *
 * @param props - Voir {@link ISubmitButtonProps}.
 * @returns Le bouton.
 * @example
 * ```tsx
 * <FormActions>
 *   <ResetButton />
 *   <SubmitButton>Créer le livre</SubmitButton>
 * </FormActions>
 * ```
 * @since 0.3.0
 */
export function SubmitButton({
  children = "Enregistrer",
  disableWhenPristine = false,
  disabled,
  variant = "contained",
  ...buttonProps
}: ISubmitButtonProps): ReactElement {
  const { isSubmitting, isDirty } = useFormState();
  return (
    <Button
      {...buttonProps}
      type="submit"
      variant={variant}
      loading={isSubmitting}
      disabled={disabled === true || (disableWhenPristine && !isDirty)}
    >
      {children}
    </Button>
  );
}
