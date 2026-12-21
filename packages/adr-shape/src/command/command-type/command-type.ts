/**
 * Types de commandes de modification d'un document (champ `type` de {@link ShapeCommand}).
 *
 * Toute modification d'un document passe par une commande sérialisable : elle peut être
 * annulée (`undo`), rejouée, enregistrée dans un journal ou envoyée sur le réseau.
 *
 * @example
 * ```ts
 * const move: ShapeCommand = {
 *   type: EShapeCommandType.MOVE_ANCHOR,
 *   partId: blade.id,
 *   anchorId: tip.id,
 *   position: vec2(210, 12),
 * };
 * ```
 * @since 0.1.0
 */
export const EShapeCommandType = {
  /** Unité d'affichage du document. */
  SET_DISPLAY_UNIT: "set-display-unit",
  /** Grille du document. */
  SET_GRID: "set-grid",
  /** Métadonnées du document. */
  SET_DOCUMENT_METADATA: "set-document-metadata",
  /** Ajout d'une pièce. */
  ADD_PART: "add-part",
  /** Suppression d'une pièce (refusée si une autre pièce y est ancrée). */
  REMOVE_PART: "remove-part",
  /** Déplacement d'une pièce dans l'ordre de dessin. */
  MOVE_PART_IN_ORDER: "move-part-in-order",
  /** Nom d'une pièce. */
  RENAME_PART: "rename-part",
  /** Métadonnées d'une pièce. */
  SET_PART_METADATA: "set-part-metadata",
  /** Placement d'une pièce (refusé s'il crée un cycle). */
  SET_PLACEMENT: "set-placement",
  /** Verrou d'une pièce dans l'éditeur. */
  SET_PART_LOCKED: "set-part-locked",
  /** Volume d'une pièce (épaisseur, profils de bord, loft), ou son retrait. */
  SET_PART_VOLUME: "set-part-volume",
  /** Contour d'une pièce : résultat de n'importe quelle opération d'édition. */
  SET_CONTOUR: "set-contour",
  /** Déplacement d'une ancre. */
  MOVE_ANCHOR: "move-anchor",
  /** Poignée d'une ancre. */
  SET_HANDLE: "set-handle",
  /** Type d'une ancre. */
  SET_ANCHOR_KIND: "set-anchor-kind",
  /** Verrou d'une ancre dans l'éditeur. */
  SET_ANCHOR_LOCKED: "set-anchor-locked",
  /** Insertion d'une ancre sans changer la forme. */
  INSERT_ANCHOR: "insert-anchor",
  /** Suppression d'une ancre. */
  REMOVE_ANCHOR: "remove-anchor",
  /** Congé : coin arrondi par un arc tangent. */
  FILLET_CORNER: "fillet-corner",
  /** Chanfrein : coin coupé par une droite. */
  CHAMFER_CORNER: "chamfer-corner",
  /** Ajout ou remplacement (par nom) d'un point nommé. */
  SET_NAMED_POINT: "set-named-point",
  /** Suppression d'un point nommé (refusée s'il sert d'ancrage). */
  REMOVE_NAMED_POINT: "remove-named-point",
  /** Ajout ou remplacement (par nom) d'une plage de bord. */
  SET_EDGE_RANGE: "set-edge-range",
  /** Suppression d'une plage de bord. */
  REMOVE_EDGE_RANGE: "remove-edge-range",
  /** Ajout ou remplacement (par identifiant) d'une cote. */
  SET_DIMENSION: "set-dimension",
  /** Suppression d'une cote. */
  REMOVE_DIMENSION: "remove-dimension",
  /** Ajout ou remplacement (par identifiant) d'un calque de référence. */
  SET_REFERENCE: "set-reference",
  /** Suppression d'un calque de référence. */
  REMOVE_REFERENCE: "remove-reference",
  /** Ajout ou remplacement (par identifiant) d'un matériau du document. */
  SET_MATERIAL: "set-material",
  /** Suppression d'un matériau inutilisé. */
  REMOVE_MATERIAL: "remove-material",
  /** Apparence d'une pièce (matériaux, motifs) : ajout, remplacement ou retrait. */
  SET_PART_APPEARANCE: "set-part-appearance",
  /** Suite de commandes appliquées et annulées ensemble. */
  BATCH: "batch",
  /** Remplacement d'une pièce par un instantané (inverse exact des opérations non réversibles). */
  RESTORE_PART: "restore-part",
} as const;

/** Valeur possible de {@link EShapeCommandType}. */
export type EShapeCommandType = (typeof EShapeCommandType)[keyof typeof EShapeCommandType];
