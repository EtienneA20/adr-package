import { numberAt } from "../../assert";
import type { TriangleMesh } from "../../mesh-triangulate";
import type { ICreaseLine } from "../height-field";

/** Écart (mm) sous lequel un sommet est sur une ligne. */
const ON_LINE = 1e-6;

/**
 * Point ramené sur une ligne de niveau, perpendiculairement à la corde qui la porte : le champ
 * étant une distance, le décalage est l'écart au niveau, du côté où cet écart diminue.
 *
 * @param line - Ligne.
 * @param point - Milieu de la corde.
 * @param chord - Direction de la corde.
 * @returns Le point, ou `undefined` s'il est déjà sur la ligne ou hors de portée du champ.
 */
function ontoLine(
  line: ICreaseLine,
  point: readonly [number, number],
  chord: readonly [number, number],
): readonly [number, number] | undefined {
  const [x, y] = point;
  const gap = Math.abs(line.level - line.field(x, y));
  if (!(gap > ON_LINE && gap < Infinity)) return undefined;
  const shift = gap / Math.hypot(...chord);
  const [nx, ny] = [-chord[1] * shift, chord[0] * shift];
  const candidates = [
    [x + nx, y + ny],
    [x - nx, y - ny],
  ] as const;
  const [first, second] = candidates.map(([cx, cy]) => Math.abs(line.level - line.field(cx, cy)));
  return Number(first) <= Number(second) ? candidates[0] : candidates[1];
}

/**
 * Ajustement des sommets ajoutés par le raffinement : quand il coupe une corde posée sur une
 * rupture de pente courbe (arc autour d'un coin rentrant), le milieu tombe à côté de la courbe
 * et y creuserait une dent. Il est ramené sur la ligne, sauf si un triangle s'en trouvait
 * retourné.
 *
 * @param mesh - Triangulation, modifiée en place.
 * @param lines - Ruptures de pente.
 * @returns La fonction à appeler après chaque coupe, avec le milieu et l'arête coupée.
 * @internal
 */
export function creaseSettler(
  mesh: TriangleMesh,
  lines: readonly ICreaseLine[],
): (middle: number, a: number, b: number) => void {
  const at = (vertex: number): [number, number] => [
    numberAt(mesh.xs, vertex),
    numberAt(mesh.ys, vertex),
  ];
  return (middle, a, b) => {
    if (!mesh.isConstrained(a, middle) || mesh.isOnBoundary(middle)) return;
    const [start, end, point] = [at(a), at(b), at(middle)];
    const line = lines.find(({ field, level }) =>
      [start, end].every(([x, y]) => Math.abs(field(x, y) - level) <= ON_LINE),
    );
    const target = line && ontoLine(line, point, [end[0] - start[0], end[1] - start[1]]);
    if (!target) return;
    mesh.moveVertex(middle, ...target);
    if (!mesh.isFanValid(middle)) mesh.moveVertex(middle, ...point);
  };
}
