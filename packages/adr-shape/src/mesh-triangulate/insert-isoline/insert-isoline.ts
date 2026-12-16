import { numberAt } from "../../assert";
import { legalize } from "../legalize";
import type { TriangleMesh } from "../triangle-mesh";

/** Écart sous lequel un sommet est considéré sur la ligne de niveau. */
const LEVEL_EPSILON = 1e-9;

/** Itérations au plus de la recherche du passage par zéro. */
const MAX_STEPS = 60;

/** Largeur d'intervalle, en paramètre d'arête, où la recherche s'arrête. */
const PARAMETER_EPSILON = 1e-12;

/** Intervalle de recherche : bornes et valeurs de la fonction, de signes opposés. */
interface IBracket {
  /** Borne basse. */
  low: number;
  /** Borne haute. */
  high: number;
  /** Valeur en `low`. */
  fLow: number;
  /** Valeur en `high`. */
  fHigh: number;
  /** Côté gardé au pas précédent (−1 bas, 1 haut, 0 aucun). */
  kept: number;
}

/**
 * Prochain point d'essai : la sécante (fausse position) si les deux valeurs sont finies, le
 * milieu sinon (le champ de distance vaut `Infinity` au-delà de sa portée).
 *
 * @param bracket - Intervalle.
 * @returns Le paramètre à évaluer.
 */
function nextGuess(bracket: IBracket): number {
  const { low, high, fLow, fHigh } = bracket;
  if (!Number.isFinite(fLow) || !Number.isFinite(fHigh)) return (low + high) / 2;
  return (low * fHigh - high * fLow) / (fHigh - fLow);
}

/**
 * Paramètre où une fonction continue change de signe sur [0, 1], par la méthode de l'Illinois
 * (fausse position modifiée, Dowell et Jarratt, 1971) : la sécante converge en quelques pas
 * sur un champ presque affin comme une distance, là où une dichotomie en demande quarante ;
 * diviser par deux la valeur d'une borne gardée deux fois de suite garantit la convergence.
 *
 * @param f - Fonction, de signes opposés en 0 et en 1.
 * @param start - Valeur en 0.
 * @param end - Valeur en 1.
 * @returns Le paramètre du passage par zéro.
 */
function crossing(f: (s: number) => number, start: number, end: number): number {
  const bracket: IBracket = { low: 0, high: 1, fLow: start, fHigh: end, kept: 0 };
  for (let step = 0; step < MAX_STEPS && bracket.high - bracket.low > PARAMETER_EPSILON; step++) {
    const guess = nextGuess(bracket);
    const value = f(guess);
    if (value === 0) return guess;
    if (Math.sign(value) === Math.sign(bracket.fLow)) {
      Object.assign(bracket, { low: guess, fLow: value });
      if (bracket.kept === -1) bracket.fHigh /= 2;
      bracket.kept = -1;
    } else {
      Object.assign(bracket, { high: guess, fHigh: value });
      if (bracket.kept === 1) bracket.fLow /= 2;
      bracket.kept = 1;
    }
  }
  return (bracket.low + bracket.high) / 2;
}

/**
 * Insère une ligne de niveau d'un champ dans la triangulation : chaque arête qu'elle traverse
 * est coupée à l'endroit exact du passage, puis les arêtes dont les deux extrémités sont sur la
 * ligne deviennent contraintes. La ligne est ainsi une chaîne d'arêtes : une rupture de pente
 * du profil (fin d'une émouture) reste nette au lieu d'être crénelée par des triangles qui la
 * chevauchent. Les découpes à moins de `minLength` d'une extrémité sont omises (triangles trop
 * fins). La triangulation est relégalisée à la fin.
 *
 * @param mesh - Triangulation, modifiée en place.
 * @param field - Champ continu en un point (mm).
 * @param level - Niveau de la ligne.
 * @param minLength - Plus courte moitié d'arête acceptée (mm).
 * @internal
 */
export function insertIsoline(
  mesh: TriangleMesh,
  field: (x: number, y: number) => number,
  level: number,
  minLength: number,
): void {
  const values: number[] = [];
  const offsetOf = (vertex: number): number => {
    values[vertex] ??= field(numberAt(mesh.xs, vertex), numberAt(mesh.ys, vertex)) - level;
    return numberAt(values, vertex);
  };
  mesh.takeTouched();
  for (const [a, b] of mesh.edges()) {
    const va = offsetOf(a);
    const vb = offsetOf(b);
    if (Math.abs(va) <= LEVEL_EPSILON || Math.abs(vb) <= LEVEL_EPSILON || va * vb > 0) continue;
    const [ax, ay, bx, by] = [
      numberAt(mesh.xs, a),
      numberAt(mesh.ys, a),
      numberAt(mesh.xs, b),
      numberAt(mesh.ys, b),
    ];
    const s = crossing((t) => field(ax + (bx - ax) * t, ay + (by - ay) * t) - level, va, vb);
    const length = Math.hypot(bx - ax, by - ay);
    if (s * length < minLength || (1 - s) * length < minLength) continue;
    const middle = mesh.addVertex(ax + (bx - ax) * s, ay + (by - ay) * s);
    values[middle] = 0;
    mesh.split(a, b, middle);
  }
  // Seules les arêtes qui touchent un sommet sur la ligne peuvent y être, et seuls les
  // triangles découpés sont à relégaliser.
  const onLevel = (vertex: number) => Math.abs(offsetOf(vertex)) <= LEVEL_EPSILON;
  const touched = mesh.takeTouched();
  const levelVertices = values.flatMap((value, vertex) =>
    Math.abs(value) <= LEVEL_EPSILON ? [vertex] : [],
  );
  for (const [a, b] of mesh.edgesAround(levelVertices)) {
    if (onLevel(a) && onLevel(b)) mesh.constrain(a, b);
  }
  legalize(mesh, mesh.edgesAround(touched));
}
