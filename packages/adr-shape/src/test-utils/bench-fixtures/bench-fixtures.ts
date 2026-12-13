import { createAnchor, createContour, createPath } from "../../create";
import { reversePath } from "../../edit";
import { EAnchorKind, type IContour, type IPath } from "../../path";
import { vec2, type IVec2 } from "../../vector";
import { sequentialIds } from "../path-arbitraries";

/** Nombre d'ancres des tracés de benchmark (budgets de `docs/specification.md`, § 11). */
export const BENCH_ANCHORS = 500;

/**
 * Tracé fermé ondulé d'ancres lisses : cercle de rayon `radius` modulé par une sinusoïde
 * (7 lobes, amplitude 5 %), poignées tangentes au tiers du pas. Représentatif d'un profil
 * dessiné : courbure variable, aucun segment droit.
 *
 * @param prefix - Préfixe des identifiants.
 * @param center - Centre.
 * @param radius - Rayon moyen (mm).
 * @param count - Nombre d'ancres.
 * @returns Le tracé, dans le sens trigonométrique.
 * @internal
 */
export function wavyPath(
  prefix: string,
  center: IVec2,
  radius: number,
  count = BENCH_ANCHORS,
): IPath {
  const createId = sequentialIds(prefix);
  const step = (2 * Math.PI) / count;
  const anchors = Array.from({ length: count }, (_, index) => {
    const angle = index * step;
    const r = radius * (1 + 0.05 * Math.sin(7 * angle));
    const dr = radius * 0.35 * Math.cos(7 * angle);
    const tangent = vec2(
      (dr * Math.cos(angle) - r * Math.sin(angle)) * (step / 3),
      (dr * Math.sin(angle) + r * Math.cos(angle)) * (step / 3),
    );
    return createAnchor(vec2(center.x + r * Math.cos(angle), center.y + r * Math.sin(angle)), {
      createId,
      kind: EAnchorKind.SMOOTH,
      handleIn: vec2(-tangent.x, -tangent.y),
      handleOut: tangent,
    });
  });
  return createPath(anchors, true);
}

/**
 * Contour de benchmark : extérieur ondulé de `BENCH_ANCHORS` ancres (rayon 100 mm) et cinq
 * trous ondulés de 100 ancres (rayon 8 mm), parcourus dans le sens horaire.
 *
 * @returns Le contour.
 * @internal
 */
export function benchContour(): IContour {
  const holes = Array.from({ length: 5 }, (_, index) => {
    const angle = (index * 2 * Math.PI) / 5;
    const hole = wavyPath(
      `h${String(index)}-`,
      vec2(50 * Math.cos(angle), 50 * Math.sin(angle)),
      8,
      100,
    );
    return reversePath(hole);
  });
  return createContour(wavyPath("o", vec2(0, 0), 100), holes);
}
