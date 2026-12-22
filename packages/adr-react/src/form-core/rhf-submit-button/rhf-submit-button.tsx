import { Box, Button, type ButtonProps } from "@mui/material";
import type { ReactElement } from "react";
import { useFormState } from "react-hook-form";

import { CheckIcon } from "../../icons";
import { mergeSx, PULSE_SX } from "../../mui-shared";
import { VisuallyHidden } from "../../ui";
import { useRHFFormContext } from "../use-rhf-form-context";
import { useSubmitSuccess } from "../use-submit-success";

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
  /**
   * Confirme un envoi réussi sur le bouton : une coche et une pulsation, pendant 1,5 s. Par
   * défaut `true` ; `false` pour un envoi qui n'enregistre rien (recherche, filtre).
   */
  confirmSuccess?: boolean | undefined;
  /** Texte annoncé aux lecteurs d'écran après un envoi réussi. Par défaut : « Enregistré ». */
  successLabel?: string | undefined;
}

/**
 * Bouton d'envoi qui montre une coche et une pulsation après une réussite. Le libellé, caché, garde
 * sa place : ni la largeur ni le nom du bouton ne changent.
 *
 * @param props - Props du bouton et état de réussite.
 * @returns Le bouton.
 */
function PulsingButton({
  succeeded,
  children,
  variant = "contained",
  sx,
  ...buttonProps
}: ButtonProps & { succeeded: boolean }): ReactElement {
  return (
    <Button
      {...buttonProps}
      type="submit"
      variant={variant}
      sx={mergeSx(succeeded ? PULSE_SX : undefined, sx)}
    >
      <Box component="span" sx={{ opacity: succeeded ? 0 : 1 }}>
        {children}
      </Box>
      {succeeded ? (
        <CheckIcon aria-hidden sx={{ position: "absolute", inset: 0, m: "auto" }} />
      ) : null}
    </Button>
  );
}

/**
 * Annonce de la réussite, hors du bouton : le nom du bouton ne doit pas changer.
 *
 * @param props - Texte annoncé et état de réussite.
 * @returns L'élément `status`, invisible à l'écran.
 */
function SuccessStatus(props: { shown: boolean; label: string }): ReactElement {
  return (
    <VisuallyHidden>
      <span role="status">{props.shown ? props.label : ""}</span>
    </VisuallyHidden>
  );
}

/**
 * Bouton de soumission du formulaire englobant : action principale (aplat d'accent), indicateur
 * de chargement et désactivation pendant l'envoi, pour éviter une double soumission, puis coche et
 * pulsation quand l'envoi a réussi (jamais après un échec).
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
  confirmSuccess = true,
  successLabel = "Enregistré",
  ...buttonProps
}: IRHFSubmitButtonProps): ReactElement | null {
  const { isSubmitting, isDirty } = useFormState();
  const { mode } = useRHFFormContext();
  const succeeded = useSubmitSuccess() && confirmSuccess;
  if (mode === "view") return null;
  return (
    <>
      <PulsingButton
        {...buttonProps}
        loading={isSubmitting}
        disabled={buttonProps.disabled === true || (disableWhenPristine && !isDirty)}
        succeeded={succeeded}
      >
        {children}
      </PulsingButton>
      {confirmSuccess ? <SuccessStatus shown={succeeded} label={successLabel} /> : null}
    </>
  );
}
