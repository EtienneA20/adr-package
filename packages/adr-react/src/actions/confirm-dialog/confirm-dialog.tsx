import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
} from "@mui/material";
import { type ReactElement, type ReactNode, useId } from "react";

import { ApiErrorAlert } from "../../content-display";

/**
 * Props de {@link ConfirmDialog}.
 *
 * @example
 * ```tsx
 * const props: IConfirmDialogProps = {
 *   open,
 *   title: "Supprimer le livre ?",
 *   onConfirm: remove,
 *   onClose: close,
 * };
 * ```
 * @since 0.4.0
 */
export interface IConfirmDialogProps {
  /** Affiche la boîte de dialogue. */
  open: boolean;
  /** Question posée, aussi nom accessible de la boîte (« Supprimer le livre ? »). */
  title: string;
  /** Conséquences de l'action, sous le titre (« Cette action est définitive. »). */
  children?: ReactNode;
  /** Libellé du bouton de confirmation. Par défaut : « Confirmer ». */
  confirmLabel?: string | undefined;
  /** Libellé du bouton d'annulation. Par défaut : « Annuler ». */
  cancelLabel?: string | undefined;
  /** Action destructive (suppression) : bouton de confirmation rouge. */
  destructive?: boolean | undefined;
  /** Action en cours : bouton de confirmation en chargement, fermeture impossible. */
  pending?: boolean | undefined;
  /** Erreur de la dernière tentative, affichée par `ApiErrorAlert` ; absente si aucune. */
  error?: unknown;
  /** Titre de l'alerte d'erreur. Par défaut : celui de l'erreur d'API. */
  errorTitle?: string | undefined;
  /** Appelée au clic sur le bouton de confirmation. */
  onConfirm: () => void;
  /** Appelée à l'annulation (bouton, touche Échap, clic hors de la boîte), sauf en cours d'action. */
  onClose: () => void;
}

/**
 * Boîte de dialogue qui demande de confirmer une action, souvent irréversible (suppression,
 * envoi, archivage) : question, conséquences, boutons « Annuler » et de confirmation, état de
 * chargement et erreur d'API.
 *
 * Composant contrôlé : l'application gère `open`, `pending` et `error` (par exemple avec une
 * mutation TanStack Query). Pour une confirmation en une ligne qui renvoie une promesse, préférer
 * `useConfirm`. Ne pas l'utiliser pour une action réversible (préférer une annulation après
 * coup) ni pour une saisie (préférer un formulaire dans une `Dialog`).
 *
 * @param props - Voir {@link IConfirmDialogProps}.
 * @returns La boîte de dialogue.
 * @example
 * ```tsx
 * <ConfirmDialog
 *   open={bookToDelete !== null}
 *   title="Supprimer le livre ?"
 *   confirmLabel="Supprimer"
 *   destructive
 *   pending={remove.isPending}
 *   error={remove.error}
 *   onConfirm={() => remove.mutate(bookToDelete.id, { onSuccess: close })}
 *   onClose={close}
 * >
 *   « {bookToDelete?.title} » sera retiré du catalogue.
 * </ConfirmDialog>
 * ```
 * @since 0.4.0
 */
export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel = "Confirmer",
  cancelLabel = "Annuler",
  destructive = false,
  pending = false,
  error,
  errorTitle,
  onConfirm,
  onClose,
}: IConfirmDialogProps): ReactElement {
  const titleId = useId();
  const descriptionId = useId();
  const close = (): void => {
    if (!pending) onClose();
  };
  return (
    <Dialog
      open={open}
      onClose={close}
      maxWidth="xs"
      fullWidth
      aria-labelledby={titleId}
      aria-describedby={children ? descriptionId : undefined}
    >
      <DialogTitle id={titleId}>{title}</DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          {children ? <DialogContentText id={descriptionId}>{children}</DialogContentText> : null}
          {error ? <ApiErrorAlert error={error} title={errorTitle} /> : null}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button variant="outlined" color="inherit" onClick={close} disabled={pending}>
          {cancelLabel}
        </Button>
        <Button
          variant="contained"
          color={destructive ? "error" : "primary"}
          loading={pending}
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
