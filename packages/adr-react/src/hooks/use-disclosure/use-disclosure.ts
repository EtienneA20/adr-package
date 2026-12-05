import { useCallback, useMemo, useState } from "react";

/**
 * État d'ouverture renvoyé par {@link useDisclosure}.
 *
 * @example
 * ```ts
 * const { isOpen, open, close }: IDisclosure = useDisclosure();
 * ```
 * @since 0.3.0
 */
export interface IDisclosure {
  /** L'élément est-il ouvert. */
  isOpen: boolean;
  /** Ouvre l'élément. */
  open: () => void;
  /** Ferme l'élément. */
  close: () => void;
  /** Inverse l'état. */
  toggle: () => void;
  /** Fixe l'état (par exemple depuis `onChange` d'un panneau repliable). */
  setOpen: (isOpen: boolean) => void;
}

/**
 * Gère l'état ouvert / fermé d'une fenêtre, d'un menu, d'un tiroir ou d'un panneau, avec des
 * fonctions stables (utilisables directement dans `onClick` et `onClose`).
 *
 * À utiliser pour tout élément qui s'ouvre et se ferme sans autre donnée. Pour une fenêtre
 * de création ou de modification d'une entité, préférer `useCrudDisclosure`.
 *
 * @param initialOpen - État initial. Par défaut `false`.
 * @returns L'état et ses fonctions.
 * @example
 * ```tsx
 * const filters = useDisclosure();
 * <Button onClick={filters.open}>Filtres</Button>
 * <Drawer open={filters.isOpen} onClose={filters.close}>…</Drawer>;
 * ```
 * @since 0.3.0
 */
export function useDisclosure(initialOpen = false): IDisclosure {
  const [isOpen, setOpen] = useState(initialOpen);
  const open = useCallback(() => {
    setOpen(true);
  }, []);
  const close = useCallback(() => {
    setOpen(false);
  }, []);
  const toggle = useCallback(() => {
    setOpen((current) => !current);
  }, []);
  return useMemo(() => ({ isOpen, open, close, toggle, setOpen }), [isOpen, open, close, toggle]);
}
