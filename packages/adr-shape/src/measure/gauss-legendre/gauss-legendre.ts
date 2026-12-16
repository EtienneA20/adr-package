/**
 * Nœuds et poids de la quadrature de Gauss-Legendre à 8 points sur [-1, 1] (paires
 * symétriques ±x). Exacte pour tout polynôme de degré ≤ 15.
 */
const NODES: readonly (readonly [number, number])[] = [
  [0.1834346424956498, 0.362683783378362],
  [0.525532409916329, 0.3137066458778873],
  [0.7966664774136267, 0.2223810344533745],
  [0.9602898564975363, 0.1012285362903763],
];

/**
 * Intègre une fonction sur [a, b] par la quadrature de Gauss-Legendre à 8 points.
 *
 * Choisie pour les intégrandes polynomiales des cubiques (aire : degré 5, moments : degré 8),
 * qu'elle intègre exactement, aux erreurs d'arrondi près ; pour la longueur (intégrande non
 * polynomiale), elle est le pas de base d'une subdivision adaptative.
 *
 * @param f - Fonction à intégrer.
 * @param a - Borne inférieure.
 * @param b - Borne supérieure.
 * @returns L'intégrale approchée.
 * @internal
 */
export function gaussLegendre(f: (t: number) => number, a: number, b: number): number {
  const half = (b - a) / 2;
  const middle = (a + b) / 2;
  let sum = 0;
  for (const [node, weight] of NODES) {
    sum += weight * (f(middle - half * node) + f(middle + half * node));
  }
  return sum * half;
}

/** Nœud de quadrature : abscisse et poids (intervalle compris). */
export interface IQuadratureNode {
  readonly t: number;
  readonly weight: number;
}

/**
 * Nœuds et poids de la quadrature de Gauss-Legendre à 8 points sur [a, b] : `∫f ≈ Σ wᵢ f(tᵢ)`.
 *
 * Pour intégrer plusieurs fonctions qui partagent un calcul coûteux (point et dérivée d'une
 * cubique pour l'aire et les moments) : une seule évaluation par nœud au lieu d'une par
 * intégrale.
 *
 * @param a - Borne inférieure.
 * @param b - Borne supérieure.
 * @returns Les huit nœuds, par paires symétriques.
 * @internal
 */
export function gaussLegendreNodes(a: number, b: number): IQuadratureNode[] {
  const half = (b - a) / 2;
  const middle = (a + b) / 2;
  return NODES.flatMap(([node, weight]) => [
    { t: middle - half * node, weight: weight * half },
    { t: middle + half * node, weight: weight * half },
  ]);
}
