import { Alert, Button, Stack } from "@mui/material";
import type { ReactElement, ReactNode } from "react";

import { DateTimeText } from "../../value-display";
import { useRHFFormContext } from "../use-rhf-form-context";

/**
 * Props de {@link RHFDraftAlert}.
 *
 * @example
 * ```tsx
 * const props: IRHFDraftAlertProps = { restoreLabel: "Reprendre ma saisie" };
 * ```
 * @since 0.3.0
 */
export interface IRHFDraftAlertProps {
  /** Message. Par défaut : « Un brouillon enregistré le … a été retrouvé. » */
  message?: ReactNode;
  /** Libellé du bouton de restauration. Par défaut : « Restaurer ». */
  restoreLabel?: string | undefined;
  /** Libellé du bouton qui supprime le brouillon. Par défaut : « Ignorer ». */
  discardLabel?: string | undefined;
}

/**
 * Propose de restaurer le brouillon retrouvé d'un formulaire (option `draft` de `RHFForm` ou
 * de `RHFFormProvider`) : message avec la date d'enregistrement, boutons « Restaurer » et
 * « Ignorer ». N'affiche rien quand aucun brouillon n'attend.
 *
 * À placer en haut d'un formulaire long ou saisi en plusieurs fois (fiche d'inscription,
 * description d'un livre), pour qu'un onglet fermé par erreur ne fasse pas perdre la saisie.
 *
 * @param props - Voir {@link IRHFDraftAlertProps}.
 * @returns L'alerte, ou rien.
 * @example
 * ```tsx
 * <RHFForm form={form} onSubmit={save} draft={{ key: "nouveau-livre" }}>
 *   <RHFDraftAlert />
 *   <RHFTextField name="title" label="Titre" />
 * </RHFForm>;
 * ```
 * @since 0.3.0
 */
export function RHFDraftAlert(props: IRHFDraftAlertProps): ReactElement | null {
  const { pendingDraft } = useRHFFormContext();
  if (!pendingDraft) return null;
  return (
    <Alert
      severity="info"
      variant="outlined"
      action={
        <Stack direction="row" spacing={1}>
          <Button size="small" onClick={pendingDraft.restore}>
            {props.restoreLabel ?? "Restaurer"}
          </Button>
          <Button size="small" color="secondary" onClick={pendingDraft.discard}>
            {props.discardLabel ?? "Ignorer"}
          </Button>
        </Stack>
      }
    >
      {props.message ?? (
        <>
          Un brouillon enregistré le <DateTimeText value={pendingDraft.savedAt} /> a été retrouvé.
        </>
      )}
    </Alert>
  );
}
