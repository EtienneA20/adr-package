import { assertArgument } from "../../assert";
import { type Dimension, EDimensionKind } from "../../document";
import { convertLength, ELengthUnit } from "../../units";

/**
 * Options de `dimensionText`.
 *
 * @example
 * ```ts
 * const options: IDimensionTextOptions = { decimals: 1, decimalSeparator: "." };
 * ```
 * @since 0.1.0
 */
export interface IDimensionTextOptions {
  /** Décimales au plus, entier de 0 à 10 (défaut 2) ; les zéros finaux sont retirés. */
  readonly decimals?: number;
  /** Séparateur décimal (défaut `,`, usage français). */
  readonly decimalSeparator?: string;
}

/**
 * Texte affiché d'une cote : libellé éventuel, préfixe `R` d'un rayon, valeur convertie dans
 * l'unité d'affichage et symbole de l'unité (« Longueur : 210 mm », « R 12,5 mm »). Un rayon
 * infini (portion droite) s'écrit « ∞ ». Partagé par le canevas et l'export SVG.
 *
 * @param dimension - Cote.
 * @param value - Valeur (mm), par exemple celle de `dimensionGeometry`.
 * @param unit - Unité d'affichage (en général `document.displayUnit`).
 * @param options - Décimales et séparateur décimal.
 * @returns Le texte.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si le nombre de décimales est invalide.
 * @example
 * ```ts
 * dimensionText(dimension, 210, ELengthUnit.MILLIMETER); // "Longueur : 210 mm"
 * dimensionText(dimension, 25.4, ELengthUnit.INCH, { decimalSeparator: "." }); // "Longueur : 1 in"
 * ```
 * @since 0.1.0
 */
export function dimensionText(
  dimension: Dimension,
  value: number,
  unit: ELengthUnit,
  options: IDimensionTextOptions = {},
): string {
  const { decimals = 2, decimalSeparator = "," } = options;
  assertArgument(
    Number.isInteger(decimals) && decimals >= 0 && decimals <= 10,
    "decimals",
    decimals,
    "un entier de 0 à 10",
  );
  const shown = Number.isFinite(value)
    ? `${String(Number(convertLength(value, ELengthUnit.MILLIMETER, unit).toFixed(decimals))).replace(".", decimalSeparator)} ${unit}`
    : "∞";
  const text = dimension.kind === EDimensionKind.RADIUS ? `R ${shown}` : shown;
  return dimension.label ? `${dimension.label} : ${text}` : text;
}
