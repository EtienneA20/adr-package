import type { IShapeUiLocale } from "../shape-ui-locale";

/**
 * Surcharge partielle de {@link IShapeUiLocale}, à toute profondeur : seuls les textes donnés
 * remplacent ceux de la locale de départ.
 *
 * @example
 * ```ts
 * const overrides: ShapeUiLocaleOverrides = { anchor: { kinds: { sharp: "Pointe" } } };
 * ```
 * @since 0.1.0
 */
export type ShapeUiLocaleOverrides = DeepPartial<IShapeUiLocale>;

/**
 * Partiel récursif d'un objet de textes.
 *
 * @typeParam T - Objet de textes.
 * @internal
 */
type DeepPartial<T> = {
  readonly [K in keyof T]?: T[K] extends string | readonly unknown[] ? T[K] : DeepPartial<T[K]>;
};

/**
 * Fusionne récursivement deux objets de textes : une valeur absente de la surcharge garde
 * celle de la base, une liste est remplacée en entier.
 *
 * @param base - Textes de départ.
 * @param overrides - Textes remplacés.
 * @returns Les textes fusionnés (nouvel objet).
 */
function mergeTexts(base: object, overrides: object): object {
  const merged: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(overrides)) {
    const current = merged[key];
    if (value === undefined) continue;
    merged[key] =
      typeof value === "object" &&
      typeof current === "object" &&
      current !== null &&
      !Array.isArray(value)
        ? mergeTexts(current, value as object)
        : value;
  }
  return merged;
}

/**
 * Complète une locale par des textes surchargés, à toute profondeur
 * (`{ anchor: { kinds: { sharp: "Pointe" } } }` ne remplace que ce texte).
 *
 * @param base - Locale de départ.
 * @param overrides - Textes remplacés.
 * @returns La locale complète (nouvel objet ; `base` n'est pas modifiée).
 * @example
 * ```tsx
 * const locale = mergeShapeUiLocale(SHAPE_UI_LOCALE_FR, { export: { button: "Télécharger" } });
 * <ShapeEditor document={document} locale={locale} />;
 * ```
 * @since 0.1.0
 */
export function mergeShapeUiLocale(
  base: IShapeUiLocale,
  overrides: ShapeUiLocaleOverrides,
): IShapeUiLocale {
  return mergeTexts(base, overrides) as IShapeUiLocale;
}
