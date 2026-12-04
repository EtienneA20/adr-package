import { useCallback, useMemo, useState } from "react";

/**
 * Opérations CRUD sur une entité, ouvertes par {@link useCrudDisclosure}.
 *
 * @example
 * ```ts
 * if (crud.action === ECrudAction.DELETE) confirmDeletion(crud.item);
 * ```
 * @since 0.3.0
 */
export const ECrudAction = {
  CREATE: "create",
  VIEW: "view",
  EDIT: "edit",
  DELETE: "delete",
} as const;

/** Valeur possible de {@link ECrudAction}. */
export type ECrudAction = (typeof ECrudAction)[keyof typeof ECrudAction];

/**
 * État et commandes renvoyés par {@link useCrudDisclosure}.
 *
 * @typeParam TItem - Entité manipulée.
 * @example
 * ```ts
 * const crud: ICrudDisclosure<IBook> = useCrudDisclosure<IBook>();
 * ```
 * @since 0.3.0
 */
export interface ICrudDisclosure<TItem> {
  /** Une opération est-elle ouverte (fenêtre, tiroir visible). */
  isOpen: boolean;
  /**
   * Dernière opération ouverte. Gardée après `close` pour que le contenu ne change pas pendant
   * l'animation de fermeture.
   */
  action: ECrudAction | undefined;
  /** Entité de la dernière opération (`undefined` pour une création sans modèle). Gardée après `close`. */
  item: TItem | undefined;
  /** Création ouverte. */
  isCreating: boolean;
  /** Consultation ouverte. */
  isViewing: boolean;
  /** Modification ouverte. */
  isEditing: boolean;
  /** Confirmation de suppression ouverte. */
  isDeleting: boolean;
  /** Mode du formulaire de l'opération (`view` en consultation), pour `RHFForm`. */
  formMode: "edit" | "view";
  /** Ouvre une création, avec un modèle facultatif (duplication). */
  openCreate: (template?: TItem) => void;
  /** Ouvre la consultation d'une entité. */
  openView: (item: TItem) => void;
  /** Ouvre la modification d'une entité. */
  openEdit: (item: TItem) => void;
  /** Ouvre la confirmation de suppression d'une entité. */
  openDelete: (item: TItem) => void;
  /** Passe de la consultation à la modification de la même entité. */
  switchToEdit: () => void;
  /** Ferme l'opération. */
  close: () => void;
  /** Props d'une `Dialog` ou d'un `Drawer` de MUI (`open`, `onClose`). */
  dialogProps: { open: boolean; onClose: () => void };
}

/** État interne : l'opération reste connue après la fermeture. */
interface ICrudState<TItem> {
  isOpen: boolean;
  action: ECrudAction | undefined;
  item: TItem | undefined;
}

/**
 * Indicateurs dérivés de l'opération ouverte.
 *
 * @param state - État courant.
 * @returns Les indicateurs par opération et le mode du formulaire.
 */
function flagsOf<TItem>(
  state: ICrudState<TItem>,
): Pick<
  ICrudDisclosure<TItem>,
  "isCreating" | "isViewing" | "isEditing" | "isDeleting" | "formMode"
> {
  const openAction = state.isOpen ? state.action : undefined;
  return {
    isCreating: openAction === ECrudAction.CREATE,
    isViewing: openAction === ECrudAction.VIEW,
    isEditing: openAction === ECrudAction.EDIT,
    isDeleting: openAction === ECrudAction.DELETE,
    formMode: state.action === ECrudAction.VIEW ? "view" : "edit",
  };
}

/**
 * Gère l'opération en cours sur une entité d'une liste : création, consultation, modification
 * ou suppression, avec l'entité concernée, pour piloter une seule fenêtre (ou un tiroir) par
 * liste.
 *
 * À utiliser dans une page de liste : chaque ligne ouvre `openView`, `openEdit` ou
 * `openDelete`, le bouton « Nouveau » ouvre `openCreate`, et la fenêtre affiche le formulaire
 * (`formMode` pour `RHFForm`) ou la confirmation selon `action`. Se combine avec `useHttpCrud`
 * (`@etiennea20/adr-react/fetch`) pour l'enregistrement.
 *
 * @typeParam TItem - Entité manipulée.
 * @returns L'état et les commandes.
 * @example
 * ```tsx
 * const crud = useCrudDisclosure<IBook>();
 * <Button onClick={() => crud.openCreate()}>Nouveau livre</Button>
 * <Dialog {...crud.dialogProps}>
 *   {crud.action === ECrudAction.DELETE
 *     ? <ConfirmDeletion book={crud.item} onDone={crud.close} />
 *     : <BookForm book={crud.item} mode={crud.formMode} onDone={crud.close} />}
 * </Dialog>;
 * ```
 * @since 0.3.0
 */
export function useCrudDisclosure<TItem>(): ICrudDisclosure<TItem> {
  const [state, setState] = useState<ICrudState<TItem>>({
    isOpen: false,
    action: undefined,
    item: undefined,
  });

  const openWith = useCallback((action: ECrudAction, item: TItem | undefined) => {
    setState({ isOpen: true, action, item });
  }, []);
  const close = useCallback(() => {
    setState((current) => ({ ...current, isOpen: false }));
  }, []);
  const switchToEdit = useCallback(() => {
    setState((current) =>
      current.isOpen && current.action === ECrudAction.VIEW
        ? { ...current, action: ECrudAction.EDIT }
        : current,
    );
  }, []);

  return useMemo(
    () => ({
      ...state,
      ...flagsOf(state),
      openCreate: (template?: TItem) => {
        openWith(ECrudAction.CREATE, template);
      },
      openView: (item: TItem) => {
        openWith(ECrudAction.VIEW, item);
      },
      openEdit: (item: TItem) => {
        openWith(ECrudAction.EDIT, item);
      },
      openDelete: (item: TItem) => {
        openWith(ECrudAction.DELETE, item);
      },
      switchToEdit,
      close,
      dialogProps: { open: state.isOpen, onClose: close },
    }),
    [state, openWith, switchToEdit, close],
  );
}
