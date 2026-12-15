import { itemAt } from "../../assert";
import { flattenPath } from "../../path";
import type { IVec2 } from "../../vector";
import {
  EEdgeFace,
  EEdgeProfileKind,
  type EdgeProfile,
  type ICustomProfile,
  type IMicroBevel,
} from "../../volume";

/**
 * Profil évalué : profondeur retirée par face en fonction de la distance au bord.
 *
 * @internal
 */
export interface IProfileShape {
  /** Distance au-delà de laquelle le profil ne retire plus rien (mm). */
  readonly reach: number;
  /** Distances des ruptures de pente (mm), où le maillage garde une arête vive. */
  readonly creases: readonly number[];
  /** Profondeur retirée par face à une distance du bord (mm, positive ou nulle). */
  readonly depth: (distance: number) => number;
}

/** Profondeur en fonction de la distance au bord. */
type DepthFunction = (distance: number) => number;

/**
 * Pente linéaire : `depth` au bord, nulle à `width`.
 *
 * @param depth - Profondeur au bord (mm).
 * @param width - Largeur (mm).
 * @returns La fonction de profondeur.
 */
function linear(depth: number, width: number): DepthFunction {
  return (distance) => (distance < width ? depth * (1 - distance / width) : 0);
}

/**
 * Ajoute un micro-biseau : sur sa largeur, une pente d'angle donné qui part du profil et
 * retire davantage près du bord (si elle est plus raide que le profil).
 *
 * @param base - Profil principal.
 * @param microBevel - Micro-biseau, ou `undefined`.
 * @returns La fonction de profondeur.
 */
function withMicroBevel(base: DepthFunction, microBevel: IMicroBevel | undefined): DepthFunction {
  if (microBevel === undefined) return base;
  const { width, angle } = microBevel;
  const slope = Math.tan(angle);
  const start = base(width);
  return (distance) =>
    distance < width
      ? Math.max(base(distance), start + (width - distance) * slope)
      : base(distance);
}

/**
 * Arc de cercle de rayon `radius` entre (0, depth) et (width, 0) dans le plan (distance,
 * profondeur), au-dessus de la corde (creux : plus de matière retirée) ou au-dessous (bombé).
 * Le centre est sur la médiatrice de la corde, du côté opposé à l'arc.
 *
 * @param depth - Profondeur au bord (mm).
 * @param width - Largeur (mm).
 * @param radius - Rayon (mm), au moins (width² + depth²) / (2 · width).
 * @param hollow - Arc au-dessus de la corde.
 * @returns La fonction de profondeur.
 */
function arc(depth: number, width: number, radius: number, hollow: boolean): DepthFunction {
  const chord = Math.hypot(width, depth);
  const offset = Math.sqrt(Math.max(0, radius * radius - (chord * chord) / 4));
  const sign = hollow ? -1 : 1;
  const cx = width / 2 + (sign * offset * depth) / chord;
  const cy = depth / 2 + (sign * offset * width) / chord;
  return (distance) => {
    if (distance >= width) return 0;
    const root = Math.sqrt(Math.max(0, radius * radius - (distance - cx) ** 2));
    return Math.max(0, hollow ? cy + root : cy - root);
  };
}

/**
 * Bombé : arc sous la corde, de flèche `bulge` fois celle de l'arc tangent à la face.
 *
 * @param depth - Profondeur au bord (mm).
 * @param width - Largeur (mm).
 * @param bulge - Bombé, de 0 (pente plate) à 1.
 * @returns La fonction de profondeur.
 */
function convex(depth: number, width: number, bulge: number): DepthFunction {
  const half = Math.hypot(width, depth) / 2;
  // Cercle tangent à la face en (width, 0) qui passe par (0, depth) : centre (width, r).
  const tangent = (width * width + depth * depth) / (2 * depth);
  const sagitta = bulge * (tangent - Math.sqrt(tangent * tangent - half * half));
  if (!(sagitta > 0)) return linear(depth, width);
  // Un profil plus profond que large : l'arc est borné à celui dont les deux extrémités restent
  // sous son centre, pour que la profondeur reste une fonction de la distance.
  const minimum = (2 * half * half) / width;
  return arc(
    depth,
    width,
    Math.max(minimum, (half * half + sagitta * sagitta) / (2 * sagitta)),
    false,
  );
}

/**
 * Arrondi en quart de cercle : vertical au bord, tangent à la face à `radius`.
 *
 * @param radius - Rayon (mm).
 * @returns La fonction de profondeur.
 */
function rounded(radius: number): DepthFunction {
  return (distance) =>
    distance < radius ? radius - Math.sqrt(Math.max(0, distance * (2 * radius - distance))) : 0;
}

/** Courbes personnalisées déjà aplaties. */
const CURVES = new WeakMap<ICustomProfile, readonly IVec2[]>();

/**
 * Courbe personnalisée, interpolée linéairement entre ses points d'aplatissement.
 *
 * @param profile - Profil personnalisé.
 * @returns La fonction de profondeur.
 */
function custom(profile: ICustomProfile): DepthFunction {
  let points = CURVES.get(profile);
  if (!points) {
    points = flattenPath(profile.curve, { tolerance: 1e-4 }).points;
    CURVES.set(profile, points);
  }
  const curve = points;
  return (distance) => {
    const x = distance / profile.width;
    if (x >= 1) return 0;
    let low = 0;
    let high = curve.length - 1;
    while (high - low > 1) {
      const middle = (low + high) >> 1;
      if (itemAt(curve, middle).x <= x) low = middle;
      else high = middle;
    }
    const a = itemAt(curve, low);
    const b = itemAt(curve, high);
    const t = b.x > a.x ? Math.min(1, Math.max(0, (x - a.x) / (b.x - a.x))) : 0;
    return profile.depth * Math.max(0, a.y + (b.y - a.y) * t);
  };
}

/**
 * Amincissement (pente plate ou creux) et son micro-biseau éventuel : ruptures de pente à la
 * fin du profil et à celle du micro-biseau.
 *
 * @param width - Largeur du profil (mm).
 * @param base - Profondeur du profil sans micro-biseau.
 * @param microBevel - Micro-biseau, ou `undefined`.
 * @returns Le profil évalué.
 */
function thinning(
  width: number,
  base: DepthFunction,
  microBevel: IMicroBevel | undefined,
): IProfileShape {
  const creases = microBevel ? [width, microBevel.width] : [width];
  return { reach: width, creases, depth: withMicroBevel(base, microBevel) };
}

/**
 * Évalue un profil de bord pour une épaisseur et des faces données. La profondeur au bord
 * d'un profil qui amincit jusqu'à une épaisseur (pente plate, creux, bombé) se répartit sur les
 * faces touchées : `(épaisseur − épaisseur au bord) / faces`.
 *
 * @param profile - Profil.
 * @param thickness - Épaisseur de la pièce (mm).
 * @param faces - Faces touchées.
 * @returns Le profil évalué.
 * @internal
 */
export function profileShape(
  profile: EdgeProfile,
  thickness: number,
  faces: EEdgeFace,
): IProfileShape {
  const share = faces === EEdgeFace.BOTH ? 2 : 1;
  switch (profile.kind) {
    case EEdgeProfileKind.FLAT: {
      const base = linear((thickness - profile.edgeThickness) / share, profile.width);
      return thinning(profile.width, base, profile.microBevel);
    }
    case EEdgeProfileKind.BEVEL:
      return {
        reach: profile.width,
        creases: [profile.width],
        depth: linear(profile.height, profile.width),
      };
    case EEdgeProfileKind.CONCAVE: {
      const depth = (thickness - profile.edgeThickness) / share;
      return thinning(
        profile.width,
        arc(depth, profile.width, profile.radius, true),
        profile.microBevel,
      );
    }
    case EEdgeProfileKind.CONVEX: {
      const depth = (thickness - profile.edgeThickness) / share;
      const creases = profile.bulge < 1 ? [profile.width] : [];
      return { reach: profile.width, creases, depth: convex(depth, profile.width, profile.bulge) };
    }
    case EEdgeProfileKind.ROUNDED:
      return { reach: profile.radius, creases: [], depth: rounded(profile.radius) };
    case EEdgeProfileKind.CUSTOM:
      return { reach: profile.width, creases: [profile.width], depth: custom(profile) };
  }
}
