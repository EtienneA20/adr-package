import { Button, type ButtonProps } from "@mui/material";
import type { ReactElement } from "react";
import { type FieldValues, useFormContext, useFormState } from "react-hook-form";

/**
 * Props de {@link ResetButton} : celles du `Button` de MUI, sauf `type` et `onClick`.
 *
 * @example
 * ```tsx
 * const props: IResetButtonProps = { children: "Annuler les modifications" };
 * ```
 * @since 0.3.0
 */
export interface IResetButtonProps extends Omit<ButtonProps, "type" | "onClick"> {
  /** Libellé du bouton. Par défaut : « Réinitialiser ». */
  children?: ButtonProps["children"];
  /** Valeurs à rétablir. Par défaut : les valeurs initiales du formulaire (`defaultValues`). */
  values?: FieldValues | undefined;
}

/**
 * Bouton secondaire qui rétablit les valeurs initiales du formulaire englobant (ou `values`) et
 * efface ses erreurs. Désactivé tant que le formulaire n'a pas été modifié ou pendant l'envoi.
 *
 * À placer dans un `Form`, à côté de `SubmitButton`.
 *
 * @param props - Voir {@link IResetButtonProps}.
 * @returns Le bouton.
 * @example
 * ```tsx
 * <ResetButton>Annuler les modifications</ResetButton>
 * ```
 * @since 0.3.0
 */
export function ResetButton({
  children = "Réinitialiser",
  values,
  disabled,
  variant = "outlined",
  color = "secondary",
  ...buttonProps
}: IResetButtonProps): ReactElement {
  const { reset } = useFormContext();
  const { isDirty, isSubmitting } = useFormState();
  return (
    <Button
      {...buttonProps}
      type="button"
      variant={variant}
      color={color}
      disabled={disabled === true || !isDirty || isSubmitting}
      onClick={() => {
        reset(values);
      }}
    >
      {children}
    </Button>
  );
}
