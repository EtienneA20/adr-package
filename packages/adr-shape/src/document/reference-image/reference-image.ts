import type { IVec2 } from "../../vector";

/**
 * Calque de référence : image affichée sous les pièces (photo, croquis scanné) pour reproduire
 * un objet existant. Le cœur ne charge jamais l'image : `source` est une URL ou une data URL
 * fournie par l'application, que seul le rendu lit.
 *
 * L'image est posée par son coin inférieur gauche, tournée autour de ce coin, à l'échelle
 * `scale` (mm par pixel), réglée par `calibrateReference`.
 *
 * @example
 * ```ts
 * const photo = createReferenceImage(url, { width: 4000, height: 3000 });
 * ```
 * @since 0.1.0
 */
export interface IReferenceImage {
  /** Identifiant, unique dans le document. */
  readonly id: string;
  /** Nom affiché. */
  readonly name: string;
  /** URL ou data URL de l'image. */
  readonly source: string;
  /** Largeur de l'image (pixels). */
  readonly width: number;
  /** Hauteur de l'image (pixels). */
  readonly height: number;
  /** Position du coin inférieur gauche dans le document (mm). */
  readonly position: IVec2;
  /** Rotation autour du coin inférieur gauche (radians). */
  readonly rotation: number;
  /** Échelle (mm par pixel). */
  readonly scale: number;
  /** Opacité, de 0 à 1. */
  readonly opacity: number;
  /** Calque affiché. */
  readonly visible: boolean;
  /** Calque verrouillé : ni sélectionnable ni déplaçable dans l'éditeur. */
  readonly locked: boolean;
}
