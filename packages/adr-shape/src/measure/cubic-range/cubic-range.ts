import { quadraticRoots } from "../quadratic-roots";

/**
 * Valeurs extrêmes d'une cubique de Bézier à une dimension sur [0, 1].
 *
 * Exactes : les extremums intérieurs sont aux racines de la dérivée, quadratique de
 * coefficients `a - 2b + c`, `2(b - a)`, `a` où `a`, `b`, `c` sont les différences des valeurs
 * de contrôle ; aucun échantillonnage.
 *
 * @param values - Les quatre valeurs de contrôle.
 * @returns Le minimum et le maximum de la courbe.
 * @internal
 */
export function cubicRange(
  values: readonly [number, number, number, number],
): readonly [min: number, max: number] {
  const [c0, c1, c2, c3] = values;
  const a = c1 - c0;
  const b = c2 - c1;
  const c = c3 - c2;
  let min = Math.min(c0, c3);
  let max = Math.max(c0, c3);
  for (const t of quadraticRoots(a - 2 * b + c, 2 * (b - a), a)) {
    if (t > 0 && t < 1) {
      const s = 1 - t;
      const value = s * s * s * c0 + 3 * s * s * t * c1 + 3 * s * t * t * c2 + t * t * t * c3;
      min = Math.min(min, value);
      max = Math.max(max, value);
    }
  }
  return [min, max];
}
