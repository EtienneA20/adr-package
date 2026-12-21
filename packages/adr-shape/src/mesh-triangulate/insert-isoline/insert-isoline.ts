import { numberAt } from "../../assert";
import { legalize } from "../legalize";
import type { TriangleMesh } from "../triangle-mesh";

/** Écart sous lequel un sommet est considéré sur la ligne de niveau. */
const LEVEL_EPSILON = 1e-9;

/** Itérations au plus de la recherche du passage par zéro. */
const MAX_STEPS = 60;

/** Largeur d'intervalle, en paramètre d'arête, où la recherche s'arrête. */
const PARAMETER_EPSILON = 1e-12;

/** Pas, en paramètre d'arête, du test de continuité. */
const CONTINUITY_STEP = 1e-6;

/** Écart (mm) au-delà duquel le champ saute. */
const MAX_JUMP = 1e-3;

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
 * Vrai si la fonction traverse zéro sans saut : le bord d'une bande de motif est aussi une
 * coupe, où le champ passe d'un coup à `Infinity`, et un sommet n'a pas à y être amené.
 *
 * @param f - Fonction le long d'une arête.
 * @param s - Paramètre du passage.
 * @returns Le résultat.
 */
function isContinuousAt(f: (s: number) => number, s: number): boolean {
  return [s - CONTINUITY_STEP, s + CONTINUITY_STEP].every((t) => Math.abs(f(t)) < MAX_JUMP);
}

/**
 * Pose un sommet trop proche de la ligne pour qu'on coupe à côté de lui : il glisse jusqu'au
 * passage (« snapping » des maillages d'isosurface, Labelle et Shewchuk, 2007). Sans cela, la
 * découpe omise laisserait un triangle à cheval sur la ligne, donc une dent dans la rupture de
 * pente. Reste en place un sommet du pourtour ou d'une ligne déjà posée, et un sommet dont le
 * déplacement retournerait un triangle.
 *
 * @param mesh - Triangulation, modifiée en place.
 * @param vertex - Sommet proche du passage.
 * @param target - Passage.
 */
function snapVertex(
  mesh: TriangleMesh,
  vertex: number,
  target: { readonly x: number; readonly y: number },
): void {
  if (mesh.hasConstraint(vertex)) return;
  const origin = { x: numberAt(mesh.xs, vertex), y: numberAt(mesh.ys, vertex) };
  mesh.moveVertex(vertex, target.x, target.y);
  if (!mesh.isFanValid(vertex)) mesh.moveVertex(vertex, origin.x, origin.y);
}

/**
 * Fait passer la ligne par une arête qu'elle traverse : par un nouveau sommet, posé à l'endroit
 * exact du passage, ou par l'extrémité toute proche. Même laissée en place, celle-ci compte
 * comme posée sur la ligne : aucune bascule d'arête ne pourra la traverser à cet endroit.
 *
 * @param mesh - Triangulation, modifiée en place.
 * @param edge - Arête et valeurs du champ, niveau déduit, à ses extrémités.
 * @param offset - Champ, niveau déduit, en un point.
 * @param minLength - Plus courte moitié d'arête acceptée (mm).
 * @returns Le sommet qui porte la ligne, ou `undefined` si le champ saute près d'une extrémité.
 */
function crossEdge(
  mesh: TriangleMesh,
  edge: { readonly a: number; readonly b: number; readonly va: number; readonly vb: number },
  offset: (x: number, y: number) => number,
  minLength: number,
): number | undefined {
  const { a, b, va, vb } = edge;
  const [ax, ay] = [numberAt(mesh.xs, a), numberAt(mesh.ys, a)];
  const [dx, dy] = [numberAt(mesh.xs, b) - ax, numberAt(mesh.ys, b) - ay];
  const along = (t: number): number => offset(ax + dx * t, ay + dy * t);
  const s = crossing(along, va, vb);
  const target = { x: ax + dx * s, y: ay + dy * s };
  if (Math.min(s, 1 - s) * Math.hypot(dx, dy) < minLength) {
    if (!isContinuousAt(along, s)) return undefined;
    const nearest = s < 0.5 ? a : b;
    snapVertex(mesh, nearest, target);
    return nearest;
  }
  const middle = mesh.addVertex(target.x, target.y);
  mesh.split(a, b, middle);
  return middle;
}

/**
 * Insère une ligne de niveau d'un champ dans la triangulation : chaque arête qu'elle traverse
 * est coupée à l'endroit exact du passage, puis les arêtes dont les deux extrémités sont sur la
 * ligne deviennent contraintes. La ligne est ainsi une chaîne d'arêtes : une rupture de pente
 * du profil (fin d'une émouture) reste nette au lieu d'être crénelée par des triangles qui la
 * chevauchent. À moins de `minLength` d'une extrémité, la découpe donnerait un triangle trop
 * fin : la ligne passe par l'extrémité, amenée sur elle si possible (voir `snapVertex`). La triangulation est
 * relégalisée à la fin.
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
  const offset = (x: number, y: number): number => field(x, y) - level;
  const offsetOf = (vertex: number): number => {
    values[vertex] ??= offset(numberAt(mesh.xs, vertex), numberAt(mesh.ys, vertex));
    return numberAt(values, vertex);
  };
  mesh.takeTouched();
  for (const [a, b] of mesh.edges()) {
    const va = offsetOf(a);
    const vb = offsetOf(b);
    if (Math.abs(va) <= LEVEL_EPSILON || Math.abs(vb) <= LEVEL_EPSILON || va * vb > 0) continue;
    const vertex = crossEdge(mesh, { a, b, va, vb }, offset, minLength);
    if (vertex !== undefined) values[vertex] = 0;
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
