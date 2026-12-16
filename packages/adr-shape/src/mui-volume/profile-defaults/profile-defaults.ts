import { EEdgeProfileKind, type EdgeProfile, type IMicroBevel } from "../../volume";

/** Micro-biseau proposé quand on l'active : 0,5 mm à 20°. */
export const DEFAULT_MICRO_BEVEL: IMicroBevel = { width: 0.5, angle: (20 * Math.PI) / 180 };

/**
 * Arrondit une valeur proposée au centième de millimètre.
 *
 * @param value - Valeur (mm).
 * @returns La valeur arrondie.
 */
function round(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Profil proposé quand on change de nature de profil, à l'échelle de l'épaisseur de la pièce :
 * largeur de trois épaisseurs, épaisseur au bord d'un dixième, rayons valides.
 *
 * @param kind - Nature du profil (hors courbe libre, qui vient de l'application).
 * @param thickness - Épaisseur de la pièce (mm).
 * @returns Le profil.
 * @internal
 */
export function defaultProfile(
  kind: Exclude<EEdgeProfileKind, typeof EEdgeProfileKind.CUSTOM>,
  thickness: number,
): EdgeProfile {
  const width = round(3 * thickness);
  const edgeThickness = round(thickness / 10);
  switch (kind) {
    case EEdgeProfileKind.FLAT:
      return { kind, width, edgeThickness };
    case EEdgeProfileKind.BEVEL:
      return { kind, width: round(thickness / 4), height: round(thickness / 4) };
    case EEdgeProfileKind.CONCAVE:
      return { kind, width, edgeThickness, radius: round(2 * width) };
    case EEdgeProfileKind.CONVEX:
      return { kind, width, edgeThickness, bulge: 0.5 };
    case EEdgeProfileKind.ROUNDED:
      return { kind, radius: round(thickness / 4) };
  }
}
