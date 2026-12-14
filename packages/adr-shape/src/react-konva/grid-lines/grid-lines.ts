import type { IGridSettings } from "../../document";
import type { IViewport } from "../../react";

/** Écart minimal entre deux lignes affichées (pixels) : en dessous, la grille serait un aplat. */
const MIN_LINE_SPACING = 6;

/**
 * Lignes de grille visibles, en pixels de l'écran.
 *
 * @internal
 */
export interface IGridLines {
  /** Abscisses des lignes verticales secondaires. */
  readonly minorX: readonly number[];
  /** Ordonnées des lignes horizontales secondaires. */
  readonly minorY: readonly number[];
  /** Abscisses des lignes verticales principales. */
  readonly majorX: readonly number[];
  /** Ordonnées des lignes horizontales principales. */
  readonly majorY: readonly number[];
}

/**
 * Positions à l'écran des multiples de `step` (mm) visibles sur un axe.
 *
 * @param step - Écart (mm).
 * @param origin - Position à l'écran du 0 (pixels).
 * @param scale - Pixels par mm, signé.
 * @param length - Longueur visible (pixels).
 * @returns Les positions, ou aucune si elles seraient trop serrées.
 */
function axisLines(step: number, origin: number, scale: number, length: number): number[] {
  if (!(step > 0) || Math.abs(step * scale) < MIN_LINE_SPACING) return [];
  const [low, high] = [-origin / scale, (length - origin) / scale].sort((a, b) => a - b) as [
    number,
    number,
  ];
  const first = Math.ceil(low / step);
  const count = Math.max(0, Math.floor(high / step) - first + 1);
  return Array.from({ length: count }, (_, index) => origin + (first + index) * step * scale);
}

/**
 * Lignes de la grille du document visibles dans la zone : principales tous les `spacing` mm,
 * secondaires à chaque subdivision ; une famille trop serrée à ce zoom n'est pas dessinée.
 *
 * @param grid - Grille du document.
 * @param viewport - Vue.
 * @param size - Taille de la zone (pixels).
 * @returns Les lignes (les secondaires excluent les principales).
 * @internal
 */
export function gridLines(
  grid: IGridSettings,
  viewport: IViewport,
  size: { readonly width: number; readonly height: number },
): IGridLines {
  const { zoom, offset } = viewport;
  const minor = grid.subdivisions > 1 ? grid.spacing / grid.subdivisions : 0;
  const majorX = axisLines(grid.spacing, offset.x, zoom, size.width);
  const majorY = axisLines(grid.spacing, offset.y, -zoom, size.height);
  const notMajor = (majors: readonly number[]) => (position: number) =>
    !majors.some((major) => Math.abs(major - position) < 0.5);
  return {
    minorX: axisLines(minor, offset.x, zoom, size.width).filter(notMajor(majorX)),
    minorY: axisLines(minor, offset.y, -zoom, size.height).filter(notMajor(majorY)),
    majorX,
    majorY,
  };
}
