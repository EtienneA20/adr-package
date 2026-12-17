/**
 * Codes stables des problèmes détectés par `validateContour`, pour traduire, trier ou
 * corriger un problème dans l'application.
 *
 * @example
 * ```ts
 * const crossings = issues.filter((issue) => issue.code === EValidationIssueCode.SELF_INTERSECTION);
 * ```
 * @since 0.1.0
 */
export const EValidationIssueCode = {
  /** Coordonnée d'ancre ou de poignée `NaN` ou infinie. */
  NON_FINITE_COORDINATE: "non-finite-coordinate",
  /** Identifiant d'ancre porté par plusieurs ancres du contour. */
  DUPLICATE_ANCHOR_ID: "duplicate-anchor-id",
  /** Tracé du contour non fermé. */
  OPEN_PATH: "open-path",
  /** Moins de 2 ancres, ou moins de 3 pour un polygone sans poignée. */
  TOO_FEW_ANCHORS: "too-few-anchors",
  /** Surface d'aire nulle. */
  ZERO_AREA: "zero-area",
  /** Tracé qui se coupe ou se touche lui-même. */
  SELF_INTERSECTION: "self-intersection",
  /** Deux tracés du contour qui se coupent (extérieur / trou ou trou / trou). */
  PATHS_INTERSECT: "paths-intersect",
  /** Trou hors de l'extérieur. */
  HOLE_OUTSIDE: "hole-outside",
  /** Trou à l'intérieur d'un autre trou. */
  NESTED_HOLE: "nested-hole",
  /** Extérieur parcouru dans le sens horaire, ou trou dans le sens trigonométrique. */
  WRONG_ORIENTATION: "wrong-orientation",
  /** Segment plus court que la longueur minimale. */
  SHORT_SEGMENT: "short-segment",
  /** Origine d'arc (`IArcOrigin`) incohérente avec la géométrie du segment. */
  ARC_ORIGIN_MISMATCH: "arc-origin-mismatch",
  /** Point nommé ou plage de bord sur une ancre absente du contour. */
  UNKNOWN_LOCATION: "unknown-location",
  /** Placement ancré vers un point nommé absent (de la pièce ou de sa cible). */
  UNKNOWN_NAMED_POINT: "unknown-named-point",
  /** Placement ancré impossible : pièce cible absente, ancrage sur soi-même ou cycle. */
  INVALID_PLACEMENT: "invalid-placement",
  /** Cote vers une pièce, une ancre, un point nommé ou une plage de bord absents. */
  UNKNOWN_DIMENSION_TARGET: "unknown-dimension-target",
  /** Traitement de bord qui vise une plage de bord absente de la pièce. */
  UNKNOWN_EDGE_RANGE: "unknown-edge-range",
  /** Volume impossible : largeur ou rayon invalide, courbe non monotone, section ouverte… */
  INVALID_VOLUME: "invalid-volume",
  /** Profil qui retirerait plus que l'épaisseur disponible : le maillage le borne. */
  PROFILE_TOO_DEEP: "profile-too-deep",
  /** Loft dont l'axe sort du contour, ou dont une perpendiculaire coupe le contour plus de deux fois. */
  LOFT_OUTSIDE_CONTOUR: "loft-outside-contour",
  /** Apparence qui désigne un matériau absent de `IShapeDocument.materials`. */
  UNKNOWN_MATERIAL: "unknown-material",
  /** Motif de surface impossible : sur une pièce sans plaque (plane ou loft). */
  INVALID_PATTERN: "invalid-pattern",
} as const;

/** Valeur possible de {@link EValidationIssueCode}. */
export type EValidationIssueCode = (typeof EValidationIssueCode)[keyof typeof EValidationIssueCode];
