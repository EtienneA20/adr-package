/**
 * Outils de l'éditeur : chacun donne un sens aux gestes du pointeur sur le canevas.
 *
 * @example
 * ```ts
 * store.setTool(EEditorTool.ADD_ANCHOR);
 * ```
 * @since 0.1.0
 */
export const EEditorTool = {
  /** Sélectionner, déplacer (pièces, ancres, segments, poignées), rectangle de sélection. */
  SELECT: "select",
  /** Clic sur un segment : insère une ancre. */
  ADD_ANCHOR: "add-anchor",
  /** Clic sur une ancre : la retire. */
  DELETE_ANCHOR: "delete-anchor",
  /** Clic : coin ↔ lisse ; glisser depuis une ancre : tire des poignées symétriques. */
  CONVERT_ANCHOR: "convert-anchor",
  /** Glisser : fait défiler la vue. */
  PAN: "pan",
  /** Deux clics sur des pièces : ajoute une cote de distance (aimantée). */
  DIMENSION: "dimension",
  /** Deux clics sur un calque de référence, puis saisie de la distance réelle. */
  CALIBRATE: "calibrate",
} as const;

/** Valeur possible de {@link EEditorTool}. */
export type EEditorTool = (typeof EEditorTool)[keyof typeof EEditorTool];
