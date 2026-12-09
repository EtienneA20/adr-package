import { type ReactElement, type ReactNode, useCallback, useRef, useState } from "react";

import { ConfirmDialog } from "../confirm-dialog";

/**
 * Demande de confirmation passée à `confirm` ({@link useConfirm}).
 *
 * @example
 * ```ts
 * const options: IConfirmOptions = { title: "Supprimer le livre ?", destructive: true };
 * ```
 * @since 0.4.0
 */
export interface IConfirmOptions {
  /** Question posée (« Supprimer le livre ? »). */
  title: string;
  /** Conséquences de l'action, sous le titre. */
  message?: ReactNode;
  /** Libellé du bouton de confirmation. Par défaut : « Confirmer ». */
  confirmLabel?: string | undefined;
  /** Libellé du bouton d'annulation. Par défaut : « Annuler ». */
  cancelLabel?: string | undefined;
  /** Action destructive : bouton de confirmation rouge. */
  destructive?: boolean | undefined;
  /** Titre de l'alerte si `action` échoue. */
  errorTitle?: string | undefined;
  /**
   * Action lancée à la confirmation. La boîte reste ouverte pendant son exécution (bouton en
   * chargement) ; en cas d'échec, l'erreur s'affiche et l'utilisateur peut réessayer ou annuler.
   */
  action?: (() => unknown) | undefined;
}

/**
 * Valeur renvoyée par {@link useConfirm}.
 *
 * @example
 * ```tsx
 * const { confirm, dialog }: IUseConfirm = useConfirm();
 * ```
 * @since 0.4.0
 */
export interface IUseConfirm {
  /**
   * Ouvre la boîte de confirmation.
   *
   * @param options - Question, libellés et action.
   * @returns `true` si l'utilisateur a confirmé (et que `action` a réussi), `false` s'il a annulé.
   */
  confirm: (options: IConfirmOptions) => Promise<boolean>;
  /** Boîte de dialogue à rendre une fois dans le composant. */
  dialog: ReactElement;
}

interface IConfirmState {
  options: IConfirmOptions;
  open: boolean;
  pending: boolean;
  error: unknown;
}

const CLOSED: IConfirmState = { options: { title: "" }, open: false, pending: false, error: null };

/**
 * Lance l'action de la demande : garde la boîte ouverte en chargement, puis la ferme en cas de
 * succès ou affiche l'erreur.
 *
 * @param action - Action à exécuter.
 * @param setState - Mise à jour de l'état de la boîte.
 * @param settle - Ferme la boîte et résout la promesse.
 */
async function runAction(
  action: () => unknown,
  setState: (update: (state: IConfirmState) => IConfirmState) => void,
  settle: (confirmed: boolean) => void,
): Promise<void> {
  setState((state) => ({ ...state, pending: true, error: null }));
  try {
    await action();
    settle(true);
  } catch (error: unknown) {
    setState((state) => ({ ...state, pending: false, error }));
  }
}

/**
 * Demande une confirmation par une promesse : `if (await confirm({ … })) …`, sans gérer l'état
 * d'ouverture d'un {@link ConfirmDialog}.
 *
 * À utiliser pour confirmer une action ponctuelle (suppression depuis une ligne de tableau,
 * départ d'une page modifiée). Avec `action`, la boîte reste ouverte pendant l'appel au serveur
 * et affiche son erreur : la promesse ne se résout à `true` qu'après le succès. Rendre `dialog`
 * une seule fois dans le composant ; un nouvel appel de `confirm` annule la demande en cours
 * (résolue à `false`).
 *
 * @returns `confirm` et la boîte de dialogue à rendre.
 * @example
 * ```tsx
 * const { confirm, dialog } = useConfirm();
 * const onDelete = async (book: IBook) => {
 *   await confirm({
 *     title: "Supprimer le livre ?",
 *     message: `« ${book.title} » sera retiré du catalogue.`,
 *     confirmLabel: "Supprimer",
 *     destructive: true,
 *     action: () => books.remove.mutateAsync(book.id),
 *   });
 * };
 * return <>{rows}{dialog}</>;
 * ```
 * @since 0.4.0
 */
export function useConfirm(): IUseConfirm {
  const [state, setState] = useState<IConfirmState>(CLOSED);
  const resolveRef = useRef<((confirmed: boolean) => void) | null>(null);

  const settle = useCallback((confirmed: boolean) => {
    resolveRef.current?.(confirmed);
    resolveRef.current = null;
    setState((current) => ({ ...current, open: false, pending: false }));
  }, []);

  const confirm = useCallback((options: IConfirmOptions) => {
    resolveRef.current?.(false);
    setState({ options, open: true, pending: false, error: null });
    return new Promise<boolean>((resolve) => {
      resolveRef.current = resolve;
    });
  }, []);

  const { options } = state;
  const onConfirm = (): void => {
    if (options.action) void runAction(options.action, setState, settle);
    else settle(true);
  };

  const dialog = (
    <ConfirmDialog
      open={state.open}
      title={options.title}
      confirmLabel={options.confirmLabel}
      cancelLabel={options.cancelLabel}
      destructive={options.destructive}
      pending={state.pending}
      error={state.error}
      errorTitle={options.errorTitle}
      onConfirm={onConfirm}
      onClose={() => {
        settle(false);
      }}
    >
      {options.message}
    </ConfirmDialog>
  );
  return { confirm, dialog };
}
