import { indexAt, realAt } from "../texel";

/** Taille d'une grille de valeurs. */
interface IGrid {
  readonly width: number;
  readonly height: number;
}

/**
 * Rayons des trois flous de boîte dont l'enchaînement approche un flou gaussien d'écart type
 * `sigma` (Wells, « Efficient synthesis of Gaussian filters by cascaded uniform filters »,
 * 1986 ; tailles de boîte de Kovesi, 2010).
 *
 * @param sigma - Écart type (pixels).
 * @returns Les trois rayons.
 * @internal
 */
export function boxRadii(sigma: number): number[] {
  const count = 3;
  const ideal = Math.sqrt((12 * sigma * sigma) / count + 1);
  let lower = Math.floor(ideal);
  if (lower % 2 === 0) lower -= 1;
  const upper = lower + 2;
  const small = Math.round(
    (12 * sigma * sigma - count * lower * lower - 4 * count * lower - 3 * count) / (-4 * lower - 4),
  );
  return Array.from({ length: count }, (_, index) => ((index < small ? lower : upper) - 1) / 2);
}

/**
 * Ramène une position dans [0, length[ (axe replié).
 *
 * @param position - Position, éventuellement hors de l'axe.
 * @param length - Longueur de l'axe.
 * @returns La position repliée.
 */
function wrap(position: number, length: number): number {
  return ((position % length) + length) % length;
}

/**
 * Positions repliées décalées de `offset` : la boucle de la somme glissante lit ainsi les
 * entrées et les sorties de la fenêtre sans calculer de modulo.
 *
 * @param length - Longueur de l'axe.
 * @param offset - Décalage.
 * @returns La position repliée de chaque position décalée.
 */
function wrapTable(length: number, offset: number): Int32Array {
  return Int32Array.from({ length }, (_, position) => wrap(position + offset, length));
}

/**
 * Flou de boîte des lignes, bords repliés (l'image est vue comme une tuile répétée : une
 * texture raccordable le reste). Somme glissante : un coût par pixel indépendant du rayon.
 *
 * @param input - Valeurs.
 * @param grid - Taille de la grille.
 * @param radius - Rayon (pixels).
 * @param output - Valeurs floutées (écrites).
 */
function blurRows(input: Float64Array, grid: IGrid, radius: number, output: Float64Array): void {
  const { width, height } = grid;
  const entering = wrapTable(width, radius + 1);
  const leaving = wrapTable(width, -radius);
  const size = 2 * radius + 1;
  for (let row = 0; row < height; row++) {
    const base = row * width;
    let sum = 0;
    for (let k = -radius; k <= radius; k++) sum += realAt(input, base + wrap(k, width));
    for (let x = 0; x < width; x++) {
      output[base + x] = sum / size;
      sum += realAt(input, base + indexAt(entering, x)) - realAt(input, base + indexAt(leaving, x));
    }
  }
}

/**
 * Flou de boîte des colonnes, bords repliés. Les rangées sont parcourues entières (une somme
 * glissante par colonne) : lire une colonne pixel par pixel sauterait d'une rangée à l'autre
 * et viderait le cache du processeur.
 *
 * @param input - Valeurs.
 * @param grid - Taille de la grille.
 * @param radius - Rayon (pixels).
 * @param output - Valeurs floutées (écrites).
 */
function blurColumns(input: Float64Array, grid: IGrid, radius: number, output: Float64Array): void {
  const { width, height } = grid;
  const entering = wrapTable(height, radius + 1);
  const leaving = wrapTable(height, -radius);
  const size = 2 * radius + 1;
  const sums = new Float64Array(width);
  for (let k = -radius; k <= radius; k++) {
    const row = wrap(k, height) * width;
    for (let x = 0; x < width; x++) sums[x] = realAt(sums, x) + realAt(input, row + x);
  }
  for (let y = 0; y < height; y++) {
    const base = y * width;
    const enteringRow = indexAt(entering, y) * width;
    const leavingRow = indexAt(leaving, y) * width;
    for (let x = 0; x < width; x++) {
      const sum = realAt(sums, x);
      output[base + x] = sum / size;
      sums[x] = sum + realAt(input, enteringRow + x) - realAt(input, leavingRow + x);
    }
  }
}

/**
 * Flou gaussien approché d'une grille de valeurs (trois flous de boîte par axe), bords
 * repliés.
 *
 * @param values - Valeurs, ligne par ligne.
 * @param grid - Taille de la grille.
 * @param sigma - Écart type (pixels), strictement positif.
 * @returns Les valeurs floutées (nouveau tableau).
 * @internal
 */
export function gaussianBlur(values: Float64Array, grid: IGrid, sigma: number): Float64Array {
  // Deux tampons alternés pour les six passes : un tableau neuf par passe (8 Mo pour
  // 1024 × 1024) occuperait surtout le ramasse-miettes.
  const rows = new Float64Array(values.length);
  const blurred = new Float64Array(values.length);
  let source = values;
  for (const radius of boxRadii(sigma)) {
    blurRows(source, grid, radius, rows);
    blurColumns(rows, grid, radius, blurred);
    source = blurred;
  }
  return blurred;
}
