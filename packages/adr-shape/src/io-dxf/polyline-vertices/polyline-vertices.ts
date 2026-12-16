import { vec2 } from "../../vector";
import type { IDxfEntity } from "../dxf-reader";
import { dxfNumber } from "../dxf-values";
import type { IPolylineVertex } from "../polyline-path";

/** Drapeau d'un VERTEX : point de contrôle du cadre d'une polyligne lissée en spline. */
const SPLINE_FRAME = 16;

/**
 * Sommets d'une LWPOLYLINE : chaque groupe 10 ouvre un sommet, les groupes 20 (ordonnée) et
 * 42 (renflement) qui suivent le complètent.
 *
 * @param entity - Entité LWPOLYLINE.
 * @returns Les sommets, dans l'ordre (une valeur illisible vaut 0).
 * @internal
 */
export function lwpolylineVertices(entity: IDxfEntity): IPolylineVertex[] {
  const vertices: { x: number; y: number; bulge: number }[] = [];
  for (const { code, value } of entity.pairs) {
    const number = Number(value);
    const finite = Number.isFinite(number) ? number : 0;
    const last = vertices.at(-1);
    if (code === 10) vertices.push({ x: finite, y: 0, bulge: 0 });
    else if (code === 20 && last) last.y = finite;
    else if (code === 42 && last) last.bulge = finite;
  }
  return vertices.map(({ x, y, bulge }) => ({ position: vec2(x, y), bulge }));
}

/**
 * Sommets d'une POLYLINE (format R12) : ses entités VERTEX, sans les points de contrôle du
 * cadre d'une polyligne lissée (seuls les points de la courbe lissée sont gardés).
 *
 * @param entity - Entité POLYLINE et ses sommets.
 * @returns Les sommets, dans l'ordre.
 * @internal
 */
export function polylineVertices(entity: IDxfEntity): IPolylineVertex[] {
  return entity.vertices
    .filter(({ pairs }) => (dxfNumber(pairs, 70) & SPLINE_FRAME) === 0)
    .map(({ pairs }) => ({
      position: vec2(dxfNumber(pairs, 10), dxfNumber(pairs, 20)),
      bulge: dxfNumber(pairs, 42),
    }));
}
