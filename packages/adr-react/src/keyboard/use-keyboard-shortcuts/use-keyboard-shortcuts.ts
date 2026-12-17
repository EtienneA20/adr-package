import { matchShortcut } from "@etiennea20/adr-misc";
import { type RefObject, useEffect, useRef } from "react";

/**
 * Raccourcis gérés par {@link useKeyboardShortcuts} : pour chaque raccourci écrit en texte
 * (`"mod+s"`, voir `parseShortcut` d'adr-misc), la fonction appelée.
 *
 * @example
 * ```ts
 * const shortcuts: KeyboardShortcuts = { "mod+s": save, escape: close };
 * ```
 * @since 0.7.0
 */
export type KeyboardShortcuts = Readonly<Record<string, (event: KeyboardEvent) => void>>;

/**
 * Options de {@link useKeyboardShortcuts}.
 *
 * @example
 * ```ts
 * const options: IUseKeyboardShortcutsOptions = { target: panelRef, enabled: open };
 * ```
 * @since 0.7.0
 */
export interface IUseKeyboardShortcutsOptions {
  /**
   * Élément qui reçoit les touches (il doit pouvoir prendre le focus : `tabIndex={0}`). Absent :
   * toute la page (`document`).
   */
  target?: RefObject<HTMLElement | null> | undefined;
  /** Active les raccourcis. Par défaut `true` (à couper quand une fenêtre modale est ouverte). */
  enabled?: boolean | undefined;
  /**
   * Garde les raccourcis dans un champ de saisie. Par défaut `false` : la frappe dans un champ
   * garde son sens (Retour arrière efface un caractère, `/` s'écrit).
   */
  allowInEditable?: boolean | undefined;
}

/**
 * Vrai si la touche vise un champ de saisie.
 *
 * @param target - Cible de l'événement.
 * @returns Vrai pour un champ, une liste déroulante ou un contenu éditable.
 */
function isEditable(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

/**
 * Raccourcis clavier sur un élément ou sur toute la page : la fonction du premier raccourci qui
 * correspond à la touche est appelée, et l'effet par défaut de la touche est annulé.
 *
 * À utiliser pour les raccourcis d'un écran (enregistrer, rechercher, fermer, outils d'un
 * éditeur). `mod` vaut Ctrl, ou Cmd sur un Mac. Une frappe dans un champ de saisie est ignorée
 * (sauf `allowInEditable`), comme une frappe déjà traitée (`defaultPrevented`) ou en cours de
 * composition (saisie d'accents, IME). Les fonctions peuvent changer à chaque rendu sans
 * réabonner l'écouteur. Afficher les raccourcis avec `formatShortcut` d'adr-misc.
 *
 * @param shortcuts - Raccourcis et fonctions, essayés dans l'ordre.
 * @param options - Voir {@link IUseKeyboardShortcutsOptions}.
 * @throws {@link RangeError} À la première frappe si un raccourci est mal écrit (voir
 * `parseShortcut` d'adr-misc).
 * @example
 * ```tsx
 * useKeyboardShortcuts({
 *   "mod+s": () => save(),
 *   "mod+k": () => openSearch(),
 *   escape: () => close(),
 * });
 * ```
 * @since 0.7.0
 */
export function useKeyboardShortcuts(
  shortcuts: KeyboardShortcuts,
  options: IUseKeyboardShortcutsOptions = {},
): void {
  const { target, enabled = true, allowInEditable = false } = options;
  const latest = useRef(shortcuts);
  useEffect(() => {
    latest.current = shortcuts;
  });
  useEffect(() => {
    if (!enabled) return undefined;
    const element: HTMLElement | Document = target ? (target.current ?? document) : document;
    const onKeyDown = (event: Event): void => {
      if (!(event instanceof KeyboardEvent)) return;
      if (event.defaultPrevented || event.isComposing) return;
      if (!allowInEditable && isEditable(event.target)) return;
      const entry = Object.entries(latest.current).find(([combo]) => matchShortcut(combo, event));
      if (entry === undefined) return;
      event.preventDefault();
      entry[1](event);
    };
    element.addEventListener("keydown", onKeyDown);
    return () => {
      element.removeEventListener("keydown", onKeyDown);
    };
  }, [target, enabled, allowInEditable]);
}
