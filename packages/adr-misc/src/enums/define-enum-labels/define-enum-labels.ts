/**
 * Libellés d'une énumération, produits par {@link defineEnumLabels}.
 *
 * @typeParam TValue - Valeurs de l'énumération.
 * @example
 * ```ts
 * const status: IEnumLabels<EBookStatus> = BOOK_STATUS;
 * status.labelOf(EBookStatus.LOANED); // "Emprunté"
 * ```
 * @since 0.6.0
 */
export interface IEnumLabels<TValue extends string | number> {
  /** Libellé de chaque valeur. */
  readonly labels: Readonly<Record<TValue, string>>;
  /**
   * Options `{ value, label }` dans l'ordre de déclaration de l'énumération, prêtes pour un champ
   * de choix (`RHFSelectField`, `RHFRadioGroupField` d'adr-react) ou un filtre.
   */
  readonly options: readonly { readonly value: TValue; readonly label: string }[];
  /**
   * Libellé d'une valeur.
   *
   * @param value - Valeur de l'énumération.
   * @returns Son libellé.
   */
  labelOf(value: TValue): string;
}

/**
 * Associe un libellé à chaque valeur d'une énumération `as const`, et en déduit les options
 * d'un champ de choix.
 *
 * À utiliser une fois par énumération affichée à l'utilisateur : le type exige un libellé pour
 * **chaque** valeur (une valeur ajoutée à l'énumération sans libellé ne compile pas), et la
 * même déclaration sert à l'affichage (`labelOf`) et aux formulaires (`options`).
 *
 * @typeParam TEnum - Type de l'objet énumération.
 * @param enumObject - Énumération `as const` (valeurs textes ou nombres).
 * @param labels - Libellé de chaque valeur.
 * @returns Les libellés, les options et `labelOf`.
 * @example
 * ```ts
 * const EBookStatus = { AVAILABLE: "available", LOANED: "loaned" } as const;
 * type EBookStatus = (typeof EBookStatus)[keyof typeof EBookStatus];
 *
 * export const BOOK_STATUS = defineEnumLabels(EBookStatus, {
 *   [EBookStatus.AVAILABLE]: "Disponible",
 *   [EBookStatus.LOANED]: "Emprunté",
 * });
 *
 * BOOK_STATUS.labelOf(book.status); // "Emprunté"
 * BOOK_STATUS.options; // [{ value: "available", label: "Disponible" }, …]
 * ```
 * @since 0.6.0
 */
export function defineEnumLabels<TEnum extends Readonly<Record<string, string | number>>>(
  enumObject: TEnum,
  labels: Readonly<Record<TEnum[keyof TEnum], string>>,
): IEnumLabels<TEnum[keyof TEnum]> {
  const options = Object.values(enumObject).map((value) =>
    Object.freeze({
      value: value as TEnum[keyof TEnum],
      label: labels[value as TEnum[keyof TEnum]],
    }),
  );
  return Object.freeze({
    labels,
    options: Object.freeze(options),
    labelOf: (value: TEnum[keyof TEnum]) => labels[value],
  });
}
