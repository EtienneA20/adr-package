/**
 * Action courante d'une ligne ({@link IRowAction}) : elle choisit l'icône intégrée du bouton, et
 * la couleur rouge pour `DELETE`.
 *
 * @example
 * ```ts
 * const action: IRowAction = { kind: ERowActionKind.EDIT, label: "Modifier", onClick: edit };
 * ```
 * @since 0.4.0
 */
export const ERowActionKind = {
  VIEW: "view",
  EDIT: "edit",
  DUPLICATE: "duplicate",
  DELETE: "delete",
} as const;

/** Valeur possible de {@link ERowActionKind}. */
export type ERowActionKind = (typeof ERowActionKind)[keyof typeof ERowActionKind];
