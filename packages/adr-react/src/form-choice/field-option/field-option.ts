/**
 * Option d'un champ de choix (`RHFSelectField`, `RHFRadioGroupField`, `RHFAutocompleteField`…).
 *
 * @typeParam TValue - Type de la valeur enregistrée (texte ou nombre).
 * @example
 * ```ts
 * const options: IFieldOption[] = [
 *   { value: "available", label: "Disponible" },
 *   { value: "loaned", label: "Emprunté", description: "Hors du rayon" },
 * ];
 * ```
 * @since 0.3.0
 */
export interface IFieldOption<TValue extends string | number = string> {
  /** Valeur enregistrée dans le formulaire. */
  value: TValue;
  /** Libellé affiché, aussi utilisé comme nom accessible. */
  label: string;
  /** Option visible mais non sélectionnable. */
  disabled?: boolean | undefined;
  /** Précision affichée sous le libellé (cases et boutons radio). */
  description?: string | undefined;
}
