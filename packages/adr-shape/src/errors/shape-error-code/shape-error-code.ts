/**
 * Codes stables des erreurs levées par adr-shape, portés par {@link ShapeError}.
 *
 * À utiliser pour traduire ou trier une erreur dans l'application : le code ne change pas
 * d'une version à l'autre, contrairement au message (en français).
 *
 * @example
 * ```ts
 * try {
 *   pathSegment(path, "inconnue");
 * } catch (error) {
 *   if (error instanceof ShapeError && error.code === EShapeErrorCode.ANCHOR_NOT_FOUND) {
 *     // ancre supprimée entre-temps
 *   }
 * }
 * ```
 * @since 0.1.0
 */
export const EShapeErrorCode = {
  /** Argument invalide : tolérance ≤ 0, dimension ≤ 0, valeur non finie… */
  INVALID_ARGUMENT: "invalid-argument",
  /** Paramètre de courbe `t` hors de [0, 1]. */
  INVALID_PARAMETER: "invalid-parameter",
  /** Aucune ancre ne porte l'identifiant demandé. */
  ANCHOR_NOT_FOUND: "anchor-not-found",
  /** Tracé inadapté à l'opération : trop peu d'ancres, tracé ouvert attendu fermé… */
  INVALID_PATH: "invalid-path",
  /** Matrice non inversible (déterminant nul). */
  SINGULAR_MATRIX: "singular-matrix",
  /** Aucune pièce ne porte l'identifiant demandé. */
  PART_NOT_FOUND: "part-not-found",
  /** Aucun point nommé ne porte le nom demandé dans la pièce. */
  NAMED_POINT_NOT_FOUND: "named-point-not-found",
  /** Identifiant ou nom déjà utilisé là où il doit être unique. */
  DUPLICATE_ID: "duplicate-id",
  /** Placement impossible : pièce cible absente, ancrage sur elle-même ou cycle d'ancrages. */
  INVALID_PLACEMENT: "invalid-placement",
  /** Donnée qui n'est pas un document valide (lecture validée par `/schema`). */
  INVALID_DOCUMENT: "invalid-document",
  /** Version de schéma absente, future ou sans chemin de migration. */
  UNSUPPORTED_SCHEMA_VERSION: "unsupported-schema-version",
  /** SVG illisible : XML mal formé, racine `<svg>` absente ou limites dépassées. */
  INVALID_SVG: "invalid-svg",
  /** Aucune cote ne porte l'identifiant demandé. */
  DIMENSION_NOT_FOUND: "dimension-not-found",
  /** Aucun calque de référence ne porte l'identifiant demandé. */
  REFERENCE_NOT_FOUND: "reference-not-found",
  /** Cote qui ne se pilote pas (cote de lecture, rayon, extrémité qui ne peut pas bouger). */
  NOT_DRIVABLE: "not-drivable",
  /** Aucune étape du configurateur ne porte l'identifiant demandé, ou aucune n'est affichée. */
  STEP_NOT_FOUND: "step-not-found",
  /** Étape du configurateur pas encore atteignable : une étape précédente n'est pas validée. */
  STEP_NOT_REACHABLE: "step-not-reachable",
  /** Étape du configurateur qui ne se valide pas : elle a encore des problèmes. */
  STEP_INVALID: "step-invalid",
  /** Brouillon de configurateur illisible : JSON invalide ou structure inattendue. */
  INVALID_DRAFT: "invalid-draft",
  /** Volume de pièce impossible à mailler (voir `validatePartVolume`). */
  INVALID_VOLUME: "invalid-volume",
  /** Aucun matériau du document ne porte l'identifiant demandé. */
  MATERIAL_NOT_FOUND: "material-not-found",
  /** Matériau encore utilisé par une pièce ou un motif : il ne peut pas être retiré. */
  MATERIAL_IN_USE: "material-in-use",
  /** DXF illisible : fichier binaire, structure mal formée ou limites dépassées. */
  INVALID_DXF: "invalid-dxf",
} as const;

/** Valeur possible de {@link EShapeErrorCode}. */
export type EShapeErrorCode = (typeof EShapeErrorCode)[keyof typeof EShapeErrorCode];
