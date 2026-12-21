import { EShortcutAction } from "../shortcut-action";

/**
 * Combinaisons de touches de chaque action. Une combinaison s'écrit en minuscules, modificateurs
 * d'abord, séparés par `+` : `mod` (Ctrl, ou Cmd sur macOS), `shift`, `alt`, puis la touche
 * (`KeyboardEvent.key` : `z`, `delete`, `arrowup`, `tab`, `escape`, `+`…). Maj n'est pas
 * comparée pour un caractère qui n'est pas une lettre (`+` s'obtient avec Maj sur certains
 * claviers). Une liste vide désactive l'action.
 *
 * @example
 * ```ts
 * const bindings: Partial<IShortcutBindings> = { [EShortcutAction.TOOL_CALIBRATE]: ["k"] };
 * ```
 * @since 0.1.0
 */
export type IShortcutBindings = Readonly<Record<EShortcutAction, readonly string[]>>;

/**
 * Raccourcis par défaut : Ctrl/Cmd+Z (annuler), Ctrl/Cmd+Maj+Z et Ctrl/Cmd+Y (rétablir),
 * Suppr et Retour arrière, Ctrl/Cmd+D (dupliquer), Ctrl/Cmd+C, X et V (copier, couper, coller),
 * Ctrl/Cmd+A (tout sélectionner), Échap, Entrée (terminer un tracé), ? (aide), V / A / D / C /
 * H / M (outils Sélection, Ajouter, Supprimer, Convertir, Main, Cote ; aucun pour Calibrer),
 * R / O / G / P / L (Rectangle, Cercle, Polygone, Plume, Mesure), + / = / − / 0 (zoom,
 * ajuster), flèches (Maj et Alt changent le pas) et Tab / Maj+Tab (ancre suivante /
 * précédente).
 *
 * @example
 * ```ts
 * useShortcuts(ref, { ...DEFAULT_SHORTCUTS, [EShortcutAction.DELETE]: ["delete"] });
 * ```
 * @since 0.1.0
 */
export const DEFAULT_SHORTCUTS: IShortcutBindings = Object.freeze({
  [EShortcutAction.UNDO]: ["mod+z"],
  [EShortcutAction.REDO]: ["mod+shift+z", "mod+y"],
  [EShortcutAction.DELETE]: ["delete", "backspace"],
  [EShortcutAction.DUPLICATE]: ["mod+d"],
  [EShortcutAction.COPY]: ["mod+c"],
  [EShortcutAction.CUT]: ["mod+x"],
  [EShortcutAction.PASTE]: ["mod+v"],
  [EShortcutAction.SELECT_ALL]: ["mod+a"],
  [EShortcutAction.CANCEL]: ["escape"],
  [EShortcutAction.CONFIRM]: ["enter"],
  [EShortcutAction.HELP]: ["?"],
  [EShortcutAction.TOOL_SELECT]: ["v"],
  [EShortcutAction.TOOL_ADD_ANCHOR]: ["a"],
  [EShortcutAction.TOOL_DELETE_ANCHOR]: ["d"],
  [EShortcutAction.TOOL_CONVERT_ANCHOR]: ["c"],
  [EShortcutAction.TOOL_PAN]: ["h"],
  [EShortcutAction.TOOL_DIMENSION]: ["m"],
  [EShortcutAction.TOOL_CALIBRATE]: [],
  [EShortcutAction.TOOL_RECTANGLE]: ["r"],
  [EShortcutAction.TOOL_CIRCLE]: ["o"],
  [EShortcutAction.TOOL_POLYGON]: ["g"],
  [EShortcutAction.TOOL_PEN]: ["p"],
  [EShortcutAction.TOOL_MEASURE]: ["l"],
  [EShortcutAction.ZOOM_IN]: ["+", "="],
  [EShortcutAction.ZOOM_OUT]: ["-"],
  [EShortcutAction.ZOOM_FIT]: ["0"],
  [EShortcutAction.NUDGE_UP]: ["arrowup", "shift+arrowup", "alt+arrowup"],
  [EShortcutAction.NUDGE_DOWN]: ["arrowdown", "shift+arrowdown", "alt+arrowdown"],
  [EShortcutAction.NUDGE_LEFT]: ["arrowleft", "shift+arrowleft", "alt+arrowleft"],
  [EShortcutAction.NUDGE_RIGHT]: ["arrowright", "shift+arrowright", "alt+arrowright"],
  [EShortcutAction.NEXT_ANCHOR]: ["tab"],
  [EShortcutAction.PREVIOUS_ANCHOR]: ["shift+tab"],
});
