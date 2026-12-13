import { EPSILON } from "../../units";

/**
 * Racines réelles de `a·t² + b·t + c = 0`.
 *
 * Sert aux extremums d'une cubique (racines de sa dérivée, de degré 2). La forme
 * `q = -(b + signe(b)·√Δ) / 2`, racines `q / a` et `c / q`, évite la soustraction de deux
 * nombres voisins de la formule classique (Numerical Recipes, § 5.6). Un coefficient
 * dominant de valeur absolue inférieure à `EPSILON` est traité comme nul (équation affine).
 *
 * @param a - Coefficient de degré 2.
 * @param b - Coefficient de degré 1.
 * @param c - Coefficient constant.
 * @returns Les racines réelles (aucune, une ou deux, non triées ; une racine double est
 *   donnée une fois).
 * @internal
 */
export function quadraticRoots(a: number, b: number, c: number): number[] {
  if (Math.abs(a) < EPSILON) {
    return Math.abs(b) < EPSILON ? [] : [-c / b];
  }
  const discriminant = b * b - 4 * a * c;
  if (discriminant < 0) return [];
  const q = -(b + (b < 0 ? -1 : 1) * Math.sqrt(discriminant)) / 2;
  return q === 0 ? [0] : [q / a, c / q];
}
