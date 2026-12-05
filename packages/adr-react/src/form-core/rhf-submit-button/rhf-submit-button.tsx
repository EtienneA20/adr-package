import { Button, type ButtonProps } from "@mui/material";
import type { ReactElement } from "react";
import { useFormState } from "react-hook-form";

import { useRHFFormContext } from "../use-rhf-form-context";

/**
 * Props de {@link RHFSubmitButton} : celles du `Button` de MUI, sauf `type` (toujours `submit`).
 *
 * @example
 * ```tsx
 * const props: IRHFSubmitButtonProps = { children: "Créer le livre", disableWhenPristine: true };
 * ```
 * @since 0.3.0
 */
export interface IRHFSubmitButtonProps extends Omit<ButtonProps, "type"> {
  /** Libellé du bouton. Par défaut : « Enregistrer ». */
  children?: ButtonProps["children"];
  /** Désactive le bouton tant que le formulaire n'a pas été modifié. Par défaut `false`. */
  disableWhenPristine?: boolean | undefined;
}

/**
 * Bouton de soumission du formulaire englobant : action principale (aplat d'accent), indicateur
 * de chargement et désactivation pendant l'envoi, pour éviter une double soumission.
 *
 * À placer dans un `RHFForm` (ou un `FormProvider`), en général dans `RHFFormActions`. Un seul bouton
 * principal par formulaire.
 *
 * @param props - Voir {@link IRHFSubmitButtonProps}.
 * @returns Le bouton, ou rien en mode consultation (`mode="view"`).
 * @example
 * ```tsx
 * <RHFFormActions>
 *   <RHFResetButton />
 *   <RHFSubmitButton>Créer le livre</RHFSubmitButton>
 * </RHFFormActions>
 * ```
 * @since 0.3.0
 */
export function RHFSubmitButton({
  children = "Enregistrer",
  disableWhenPristine = false,
  disabled,
  variant = "contained",
  ...buttonProps
}: IRHFSubmitButtonProps): ReactElement | null {
  const { isSubmitting, isDirty } = useFormState();
  const { mode } = useRHFFormContext();
  if (mode === "view") return null;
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
