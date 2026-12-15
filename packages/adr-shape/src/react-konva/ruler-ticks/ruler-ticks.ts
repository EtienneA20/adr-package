import { convertLength, ELengthUnit } from "../../units";

/**
 * Graduation d'une règle.
 *
 * @internal
 */
export interface IRulerTick {
  /** Position à l'écran le long de la règle (pixels). */
  readonly position: number;
  /** Texte d'une graduation principale (valeur dans l'unité d'affichage), absent sinon. */
  readonly label?: string;
}

/** Écart minimal entre deux graduations principales (pixels). */
const MIN_MAJOR_SPACING = 60;

/** Graduations secondaires entre deux principales. */
const MINOR_DIVISIONS = 5;

/**
 * Pas « rond » (1, 2 ou 5 × 10ⁿ, dans l'unité d'affichage) dont l'écart à l'écran dépasse
 * `MIN_MAJOR_SPACING`, pour des étiquettes lisibles à tout zoom.
 *
 * @param pixelsPerUnit - Pixels par unité d'affichage.
 * @returns Le pas, dans l'unité d'affichage.
 */
function niceStep(pixelsPerUnit: number): number {
  const raw = MIN_MAJOR_SPACING / pixelsPerUnit;
  const power = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 5, 10].map((factor) => factor * power).find((step) => step >= raw) ?? raw;
}

/**
 * Texte d'une graduation : valeur arrondie au pas (sans erreur flottante visible).
 *
 * @param value - Valeur dans l'unité d'affichage.
 * @param step - Pas principal.
 * @param decimalSeparator - Séparateur décimal.
 * @returns Le texte.
 */
function tickLabel(value: number, step: number, decimalSeparator: string): string {
  const decimals = Math.max(0, -Math.floor(Math.log10(step)));
  return String(Number(value.toFixed(decimals)) + 0).replace(".", decimalSeparator);
}

/**
 * Paramètres d'une règle.
 *
 * @internal
 */
export interface IRulerOptions {
  /** Position à l'écran de la valeur 0 (pixels). */
  readonly origin: number;
  /** Pixels par millimètre, signé : négatif quand les valeurs croissent vers le haut. */
  readonly scale: number;
  /** Longueur de la règle (pixels). */
  readonly length: number;
  /** Unité d'affichage des étiquettes. */
  readonly unit: ELengthUnit;
  /** Séparateur décimal. */
  readonly decimalSeparator: string;
}

/**
 * Graduations visibles d'une règle : principales étiquetées à un pas rond de l'unité
 * d'affichage, secondaires au cinquième du pas.
 *
 * @param options - Origine, échelle, longueur et unité.
 * @returns Les graduations, de la plus proche du début de la règle à la plus lointaine.
 * @internal
 */
export function rulerTicks(options: IRulerOptions): IRulerTick[] {
  const { origin, scale, length, unit, decimalSeparator } = options;
  const millimetersPerUnit = convertLength(1, unit, ELengthUnit.MILLIMETER);
  const pixelsPerUnit = Math.abs(scale) * millimetersPerUnit;
  const step = niceStep(pixelsPerUnit) / MINOR_DIVISIONS;
  const valueAt = (position: number): number => (position - origin) / scale / millimetersPerUnit;
  const [low, high] = [valueAt(0), valueAt(length)].sort((a, b) => a - b) as [number, number];
  const first = Math.ceil(low / step);
  const count = Math.max(0, Math.floor(high / step) - first + 1);
  const ticks = Array.from({ length: count }, (_, index) => {
    const n = first + index;
    const value = n * step;
    const position = origin + value * millimetersPerUnit * scale;
    return n % MINOR_DIVISIONS === 0
      ? { position, label: tickLabel(value, step * MINOR_DIVISIONS, decimalSeparator) }
      : { position };
  });
  return ticks.sort((a, b) => a.position - b.position);
}
