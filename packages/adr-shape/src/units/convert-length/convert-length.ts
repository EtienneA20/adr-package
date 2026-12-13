import { assertFinite, assertPositive } from "../../assert";
import { DEFAULT_DPI, ELengthUnit } from "../length-unit";

/**
 * Options de conversion d'unités.
 *
 * @example
 * ```ts
 * const options: IUnitOptions = { dpi: 300 };
 * ```
 * @since 0.1.0
 */
export interface IUnitOptions {
  /** Résolution en pixels par pouce, pour l'unité `px` (défaut {@link DEFAULT_DPI}). */
  readonly dpi?: number;
}

const MM_PER_INCH = 25.4;
const POINTS_PER_INCH = 72;

/**
 * Taille d'une unité en millimètres.
 *
 * @param unit - Unité.
 * @param dpi - Résolution, pour les pixels.
 * @returns Le nombre de millimètres dans une unité.
 */
function millimetersPerUnit(unit: ELengthUnit, dpi: number): number {
  switch (unit) {
    case ELengthUnit.MILLIMETER:
      return 1;
    case ELengthUnit.CENTIMETER:
      return 10;
    case ELengthUnit.METER:
      return 1000;
    case ELengthUnit.INCH:
      return MM_PER_INCH;
    case ELengthUnit.POINT:
      return MM_PER_INCH / POINTS_PER_INCH;
    case ELengthUnit.PIXEL:
      return MM_PER_INCH / dpi;
  }
}

/**
 * Convertit une longueur d'une unité vers une autre.
 *
 * À utiliser aux frontières : saisie d'une cote en pouces, import d'un SVG en pixels,
 * affichage en centimètres. Les calculs internes restent en millimètres.
 *
 * @param value - Longueur à convertir.
 * @param from - Unité de `value`.
 * @param to - Unité souhaitée.
 * @param options - Résolution pour les pixels.
 * @returns La longueur exprimée dans l'unité `to`.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si `value` n'est pas fini ou si `dpi` n'est
 * pas strictement positif.
 * @example
 * ```ts
 * convertLength(2, ELengthUnit.INCH, ELengthUnit.MILLIMETER); // 50.8
 * convertLength(300, ELengthUnit.PIXEL, ELengthUnit.MILLIMETER, { dpi: 300 }); // 25.4
 * ```
 * @since 0.1.0
 */
export function convertLength(
  value: number,
  from: ELengthUnit,
  to: ELengthUnit,
  options: IUnitOptions = {},
): number {
  const dpi = options.dpi ?? DEFAULT_DPI;
  assertFinite(value, "value");
  assertPositive(dpi, "dpi");
  if (from === to) return value;
  return (value * millimetersPerUnit(from, dpi)) / millimetersPerUnit(to, dpi);
}

/**
 * Convertit une longueur vers les millimètres (unité interne).
 *
 * @param value - Longueur à convertir.
 * @param unit - Unité de `value`.
 * @param options - Résolution pour les pixels.
 * @returns La longueur en millimètres.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` (voir {@link convertLength}).
 * @example
 * ```ts
 * toMillimeters(21, ELengthUnit.CENTIMETER); // 210
 * ```
 * @since 0.1.0
 */
export function toMillimeters(value: number, unit: ELengthUnit, options?: IUnitOptions): number {
  return convertLength(value, unit, ELengthUnit.MILLIMETER, options);
}

/**
 * Convertit une longueur en millimètres vers une autre unité (affichage, export).
 *
 * @param value - Longueur en millimètres.
 * @param unit - Unité souhaitée.
 * @param options - Résolution pour les pixels.
 * @returns La longueur dans l'unité `unit`.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` (voir {@link convertLength}).
 * @example
 * ```ts
 * fromMillimeters(254, ELengthUnit.INCH); // 10
 * ```
 * @since 0.1.0
 */
export function fromMillimeters(value: number, unit: ELengthUnit, options?: IUnitOptions): number {
  return convertLength(value, ELengthUnit.MILLIMETER, unit, options);
}
