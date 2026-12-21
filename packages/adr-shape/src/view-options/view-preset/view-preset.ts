/**
 * Vues prédéfinies de `ShapeViewer`, nommées dans le repère du document (x à droite, y en
 * profondeur, z = épaisseur vers le haut).
 *
 * @example
 * ```ts
 * viewerRef.current?.setView(EViewPreset.TOP);
 * ```
 * @since 0.1.0
 */
export const EViewPreset = {
  /** De face : depuis les y négatifs. */
  FRONT: "front",
  /** De dessus : depuis les z positifs (vue en plan). */
  TOP: "top",
  /** De côté : depuis les x positifs (à droite). */
  SIDE: "side",
  /** De derrière : depuis les y positifs. */
  BACK: "back",
  /** De gauche : depuis les x négatifs. */
  LEFT: "left",
  /** De dessous : depuis les z négatifs. */
  BOTTOM: "bottom",
  /** Trois quarts : de face, de droite et de dessus. */
  THREE_QUARTER: "three-quarter",
} as const;

/** Valeur possible de {@link EViewPreset}. */
export type EViewPreset = (typeof EViewPreset)[keyof typeof EViewPreset];
