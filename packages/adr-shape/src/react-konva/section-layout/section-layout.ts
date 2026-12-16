import type { IVec2 } from "../../vector";

/** Nombre maximal d'abscisses examinées pour trouver l'épaisseur maximale. */
const MAX_SAMPLES = 256;

/**
 * Épaisseur mesurée sur une coupe : abscisse et cotes basse et haute.
 *
 * @internal
 */
export interface ISectionThickness {
  /** Abscisse le long de la droite de coupe (mm). */
  readonly x: number;
  /** Cote basse (mm). */
  readonly bottom: number;
  /** Cote haute (mm). */
  readonly top: number;
}

/**
 * Mise à l'échelle d'une coupe dans une zone de dessin, à la même échelle sur les deux axes.
 *
 * @internal
 */
export interface ISectionLayout {
  /** Pixels par millimètre. */
  readonly scale: number;
  /** Point de la coupe (x le long de la droite, y = z) vers l'écran (y vers le bas). */
  readonly toScreen: (point: IVec2) => IVec2;
}

/**
 * Cadre des polygones dans une zone, centrés, à la même échelle sur les deux axes (la coupe
 * n'est pas déformée).
 *
 * @param polygons - Polygones de la coupe (non vides).
 * @param width - Largeur de la zone (px).
 * @param height - Hauteur de la zone (px).
 * @param margin - Marges horizontale et verticale (px).
 * @returns L'échelle et la conversion vers l'écran.
 * @internal
 */
export function sectionLayout(
  polygons: readonly (readonly IVec2[])[],
  width: number,
  height: number,
  margin: IVec2,
): ISectionLayout {
  const points = polygons.flat();
  const xs = points.map(({ x }) => x);
  const ys = points.map(({ y }) => y);
  const [minX, maxX, minY, maxY] = [
    Math.min(...xs),
    Math.max(...xs),
    Math.min(...ys),
    Math.max(...ys),
  ];
  const scale = Math.min(
    Math.max(width - 2 * margin.x, 1) / Math.max(maxX - minX, 1e-9),
    Math.max(height - 2 * margin.y, 1) / Math.max(maxY - minY, 1e-9),
  );
  const offsetX = (width - (maxX - minX) * scale) / 2;
  const offsetY = (height - (maxY - minY) * scale) / 2;
  return {
    scale,
    toScreen: ({ x, y }) => ({ x: offsetX + (x - minX) * scale, y: offsetY + (maxY - y) * scale }),
  };
}

/**
 * Épaisseur d'un polygone à une abscisse : écart entre les traversées la plus basse et la plus
 * haute de la verticale (extrémités des côtés comprises, côtés verticaux ignorés).
 *
 * @param polygon - Polygone fermé.
 * @param x - Abscisse.
 * @returns L'épaisseur mesurée, ou `undefined` si la verticale manque le polygone.
 * @internal
 */
export function thicknessAt(polygon: readonly IVec2[], x: number): ISectionThickness | undefined {
  const ys: number[] = [];
  polygon.forEach((a, index) => {
    const b = polygon[(index + 1) % polygon.length] ?? a;
    if (a.x === b.x || x < Math.min(a.x, b.x) || x > Math.max(a.x, b.x)) return;
    ys.push(a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x));
  });
  return ys.length === 0 ? undefined : { x, bottom: Math.min(...ys), top: Math.max(...ys) };
}

/**
 * Épaisseurs remarquables d'une coupe : au premier bord rencontré le long de la droite, et
 * maximale (cherchée aux abscisses des sommets, au plus `MAX_SAMPLES` par polygone).
 *
 * @param polygons - Polygones de la coupe (non vides).
 * @returns Les épaisseurs au bord et maximale.
 * @internal
 */
export function sectionThickness(polygons: readonly (readonly IVec2[])[]): {
  edge: ISectionThickness | undefined;
  max: ISectionThickness | undefined;
} {
  const first = polygons.reduce((best, polygon) =>
    Math.min(...polygon.map(({ x }) => x)) < Math.min(...best.map(({ x }) => x)) ? polygon : best,
  );
  const edge = thicknessAt(first, Math.min(...first.map(({ x }) => x)));
  const samples = polygons.flatMap((polygon) => {
    const step = Math.max(1, Math.floor(polygon.length / MAX_SAMPLES));
    return polygon
      .filter((_, index) => index % step === 0)
      .map(({ x }) => thicknessAt(polygon, x))
      .filter((sample) => sample !== undefined);
  });
  const max = samples.reduce<ISectionThickness | undefined>(
    (best, sample) =>
      best && best.top - best.bottom >= sample.top - sample.bottom ? best : sample,
    undefined,
  );
  return { edge, max };
}
