import type { IVec2 } from "../../vector";

/**
 * Segment d'un tracé SVG normalisé : coordonnées absolues, raccourcis (`H`, `V`, `S`, `T`)
 * développés, quadratiques élevées en cubiques. Unités utilisateur du SVG (y vers le bas).
 *
 * @internal
 */
export type SvgPathSegment =
  | { readonly kind: "move"; readonly to: IVec2 }
  | { readonly kind: "line"; readonly to: IVec2 }
  | { readonly kind: "cubic"; readonly c1: IVec2; readonly c2: IVec2; readonly to: IVec2 }
  | {
      readonly kind: "arc";
      readonly rx: number;
      readonly ry: number;
      /** Rotation de l'axe x de l'ellipse (radians). */
      readonly rotation: number;
      readonly largeArc: boolean;
      readonly sweep: boolean;
      readonly to: IVec2;
    }
  | { readonly kind: "close" };
