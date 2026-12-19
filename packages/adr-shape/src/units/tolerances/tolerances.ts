/**
 * Seuil d'égalité des coordonnées, en millimètres (1e-9 mm). Sous ce seuil, deux points sont
 * confondus et un vecteur est considéré comme nul.
 *
 * Choisi très en dessous de la précision exigée (0,01 mm) mais au-dessus du bruit des calculs
 * en double précision sur des pièces de 2 m (ordre de 1e-13 mm).
 *
 * @example
 * ```ts
 * nearlyEqual(0.1 + 0.2, 0.3, EPSILON); // true
 * ```
 * @since 0.1.0
 */
export const EPSILON = 1e-9;

/**
 * Précision visée par défaut des calculs itératifs (longueur d'arc, point le plus proche),
 * en millimètres (1e-4 mm, cent fois mieux que la précision exigée de 0,01 mm).
 *
 * @example
 * ```ts
 * pathLength(path, { precision: DEFAULT_PRECISION });
 * ```
 * @since 0.1.0
 */
export const DEFAULT_PRECISION = 1e-4;

/**
 * Plus grande coordonnée (en valeur absolue) et plus grande longueur acceptées d'une source
 * externe, en millimètres (1 km) : `importSvg` et `importDxf` ignorent ce qui en sort, les
 * schémas de `/schema` le refusent.
 *
 * Largement au-dessus des pièces visées (2 m), elle borne le coût des calculs qu'un fichier
 * hostile ou absurde peut déclencher (aplatissement, maillage) et garde la double précision
 * loin sous la précision exigée.
 *
 * @example
 * ```ts
 * const usable = Math.abs(position.x) <= MAX_COORDINATE;
 * ```
 * @since 0.1.0
 */
export const MAX_COORDINATE = 1_000_000;

/**
 * Écart maximal par défaut entre une courbe et sa polyligne d'aplatissement, en millimètres
 * (0,01 mm : la précision exigée, suffisante pour l'affichage et la validation).
 *
 * @example
 * ```ts
 * flattenPath(path, { tolerance: DEFAULT_FLATTEN_TOLERANCE });
 * ```
 * @since 0.1.0
 */
export const DEFAULT_FLATTEN_TOLERANCE = 0.01;

/**
 * Longueur de segment sous laquelle la validation émet un avertissement, en millimètres
 * (0,01 mm : un segment plus court n'est pas fabricable et fausse les tangentes).
 *
 * @example
 * ```ts
 * validateContour(contour, { minSegmentLength: DEFAULT_MIN_SEGMENT_LENGTH });
 * ```
 * @since 0.1.0
 */
export const DEFAULT_MIN_SEGMENT_LENGTH = 0.01;

/**
 * Écart radial maximal par défaut entre un arc ou un cercle et ses cubiques, en millimètres
 * (0,001 mm : dix fois mieux que la précision exigée, avec peu d'ancres ; quatre pour un
 * cercle jusqu'à 3,7 mm de rayon, neuf vers 500 mm). L'export réutilise l'arc exact.
 *
 * @example
 * ```ts
 * createCirclePath(vec2(0, 0), 10, { tolerance: DEFAULT_ARC_TOLERANCE });
 * ```
 * @since 0.1.0
 */
export const DEFAULT_ARC_TOLERANCE = 0.001;

/**
 * Écart maximal par défaut entre une polyligne saisie (main levée, import) et les cubiques
 * qui l'approchent, en millimètres. Plus large que la précision exigée : il lisse le bruit de
 * saisie au lieu de le reproduire.
 *
 * @example
 * ```ts
 * fitPolyline(stroke, { tolerance: DEFAULT_FIT_TOLERANCE });
 * ```
 * @since 0.1.0
 */
export const DEFAULT_FIT_TOLERANCE = 0.1;

/**
 * Écart maximal par défaut entre la position miroir d'une ancre et celle de sa partenaire pour
 * l'édition symétrique, en millimètres (0,01 mm : la précision exigée ; au-delà, l'ancre n'a pas
 * de partenaire et se modifie seule).
 *
 * @example
 * ```ts
 * mirrorPartner(part.contour, "a3", axis, DEFAULT_SYMMETRY_TOLERANCE);
 * ```
 * @since 0.1.0
 */
export const DEFAULT_SYMMETRY_TOLERANCE = 0.01;

/**
 * Épaisseur minimale par défaut d'une pièce en volume, en millimètres (0,05 mm : un bord plus
 * fin n'est pas fabricable, et une épaisseur nulle rendrait le maillage non étanche). Un profil
 * de bord qui descendrait plus bas est borné à cette valeur et signalé (`PROFILE_TOO_DEEP`).
 *
 * @example
 * ```ts
 * meshPart(blade, { minThickness: DEFAULT_MIN_THICKNESS });
 * ```
 * @since 0.1.0
 */
export const DEFAULT_MIN_THICKNESS = 0.05;
