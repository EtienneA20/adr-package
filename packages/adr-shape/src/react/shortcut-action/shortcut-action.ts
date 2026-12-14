/**
 * Actions de l'éditeur déclenchables au clavier (`useShortcuts`), chacune liée à des
 * combinaisons de touches par `IShortcutBindings`.
 *
 * @example
 * ```ts
 * const bindings = { [EShortcutAction.DUPLICATE]: ["mod+j"] };
 * ```
 * @since 0.1.0
 */
export const EShortcutAction = {
  /** Annuler. */
  UNDO: "undo",
  /** Rétablir. */
  REDO: "redo",
  /** Supprimer la sélection. */
  DELETE: "delete",
  /** Dupliquer les pièces sélectionnées (les copies sont sélectionnées). */
  DUPLICATE: "duplicate",
  /** Sélectionner toutes les pièces non verrouillées. */
  SELECT_ALL: "select-all",
  /** Abandonner le geste en cours (aperçu, calibration), sinon vider la sélection. */
  CANCEL: "cancel",
  /** Outil Sélection. */
  TOOL_SELECT: "tool-select",
  /** Outil Ajouter une ancre. */
  TOOL_ADD_ANCHOR: "tool-add-anchor",
  /** Outil Supprimer une ancre. */
  TOOL_DELETE_ANCHOR: "tool-delete-anchor",
  /** Outil Convertir une ancre. */
  TOOL_CONVERT_ANCHOR: "tool-convert-anchor",
  /** Outil Main (défilement). */
  TOOL_PAN: "tool-pan",
  /** Outil Cote. */
  TOOL_DIMENSION: "tool-dimension",
  /** Outil Calibrer un calque. */
  TOOL_CALIBRATE: "tool-calibrate",
  /** Zoomer autour du centre de l'élément. */
  ZOOM_IN: "zoom-in",
  /** Dézoomer autour du centre de l'élément. */
  ZOOM_OUT: "zoom-out",
  /** Ajuster la vue au document. */
  ZOOM_FIT: "zoom-fit",
  /** Déplacer la sélection vers le haut (0,1 mm ; Maj : 1 mm ; Alt : 10 mm). */
  NUDGE_UP: "nudge-up",
  /** Déplacer la sélection vers le bas. */
  NUDGE_DOWN: "nudge-down",
  /** Déplacer la sélection vers la gauche. */
  NUDGE_LEFT: "nudge-left",
  /** Déplacer la sélection vers la droite. */
  NUDGE_RIGHT: "nudge-right",
  /** Sélectionner l'ancre suivante de la pièce ; après la dernière, rend la main à la page. */
  NEXT_ANCHOR: "next-anchor",
  /** Sélectionner l'ancre précédente de la pièce ; avant la première, rend la main. */
  PREVIOUS_ANCHOR: "previous-anchor",
} as const;

/** Valeur possible de {@link EShortcutAction}. */
export type EShortcutAction = (typeof EShortcutAction)[keyof typeof EShortcutAction];
