/**
 * Orientation d'une vue 3D : d'où la caméra regarde la scène.
 *
 * @example
 * ```ts
 * const front: IViewOrientation = { azimuth: 0, elevation: 0 };
 * const above: IViewOrientation = { azimuth: 0, elevation: 90 };
 * ```
 * @since 0.3.0
 */
export interface IViewOrientation {
  /** Angle autour de la verticale (degrés) : 0 de face, 90 à droite, -90 à gauche. */
  readonly azimuth: number;
  /** Hauteur (degrés) : 0 à l'horizontale, 90 au-dessus, -90 au-dessous. */
  readonly elevation: number;
}
