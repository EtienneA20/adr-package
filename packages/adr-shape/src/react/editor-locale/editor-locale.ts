import type { EEditorTool } from "../editor-tool";

/** Outils qui ajoutent une pièce. */
type DrawingTool =
  | typeof EEditorTool.RECTANGLE
  | typeof EEditorTool.CIRCLE
  | typeof EEditorTool.POLYGON
  | typeof EEditorTool.PEN;

/**
 * Textes affichés et annoncés par l'éditeur (région `aria-live`, libellés d'historique, noms
 * des outils). Objet complet et surchargeable : `{ ...EDITOR_LOCALE_FR, canvasLabel: "…" }`.
 *
 * @example
 * ```ts
 * const store = createShapeEditorStore(document, { locale: EDITOR_LOCALE_EN });
 * ```
 * @since 0.1.0
 */
export interface IEditorLocale {
  /** Nom accessible du canevas. */
  readonly canvasLabel: string;
  /** Séparateur décimal des valeurs annoncées. */
  readonly decimalSeparator: string;
  /** Nom de chaque outil. */
  readonly tools: Readonly<Record<EEditorTool, string>>;
  /** Mode d'emploi de chaque outil qui en a besoin, affiché en bas du canevas. */
  readonly hints: Partial<Readonly<Record<EEditorTool, string>>>;
  /** Mode d'emploi de l'outil Calibrer quand le document n'a aucun calque de référence. */
  readonly calibrateEmpty: string;
  /** Indication d'un canevas inactif, au-dessus duquel la page défile. */
  readonly activationHint: string;
  /** Nom donné à une pièce dessinée, par outil (la plume donne le sien à `PEN`). */
  readonly shapes: Readonly<Record<DrawingTool, string>>;
  /** Libellés des entrées d'historique produites par l'éditeur. */
  readonly actions: {
    /** Déplacement de la sélection. */
    readonly move: string;
    /** Suppression de la sélection. */
    readonly delete: string;
    /** Duplication de la sélection. */
    readonly duplicate: string;
    /** Suppression après copie (couper). */
    readonly cut: string;
    /** Collage de pièces. */
    readonly paste: string;
    /** Ajout d'une pièce dessinée. */
    readonly addPart: string;
    /** Insertion d'une ancre. */
    readonly addAnchor: string;
    /** Retrait d'une ancre. */
    readonly deleteAnchor: string;
    /** Conversion d'une ancre (coin, lisse) ou tirage de ses poignées. */
    readonly convertAnchor: string;
    /** Ajout d'une cote. */
    readonly addDimension: string;
    /** Saisie de la valeur d'une cote. */
    readonly setDimension: string;
    /** Calibration d'un calque de référence. */
    readonly calibrate: string;
  };
  /**
   * Messages annoncés aux lecteurs d'écran. Gabarits : `{nom}` est remplacé par la valeur du
   * même nom.
   */
  readonly announce: {
    /** Outil choisi : `{tool}`. */
    readonly tool: string;
    /** Sélection vidée. */
    readonly selectionNone: string;
    /** Un élément sélectionné. */
    readonly selectionOne: string;
    /** Plusieurs éléments sélectionnés : `{count}`. */
    readonly selectionMany: string;
    /** Ancre atteinte au clavier : `{rank}` (à partir de 1), `{x}`, `{y}` (avec l'unité). */
    readonly anchor: string;
    /** Annulation : `{label}` (libellé de l'entrée). */
    readonly undo: string;
    /** Annulation d'une entrée sans libellé. */
    readonly undoUnlabeled: string;
    /** Rétablissement : `{label}`. */
    readonly redo: string;
    /** Rétablissement d'une entrée sans libellé. */
    readonly redoUnlabeled: string;
    /** Rien à annuler ou à rétablir. */
    readonly nothing: string;
    /** Valeur d'une cote : `{text}` (« Longueur : 210 mm »). */
    readonly dimension: string;
    /** Opération refusée : `{message}` (message de l'erreur). */
    readonly error: string;
    /** Calibration : deux points choisis, distance réelle attendue. */
    readonly calibration: string;
    /** Action refusée sur une ancre verrouillée. */
    readonly anchorLocked: string;
    /** Sélection supprimée. */
    readonly deleted: string;
    /** Pièces dupliquées ou collées : `{count}`. */
    readonly added: string;
    /** Pièces copiées : `{count}`. */
    readonly copied: string;
    /** Sélection déplacée au clavier : `{x}`, `{y}` (avec l'unité). */
    readonly moved: string;
    /** Pièce dessinée : `{name}`, `{size}`. */
    readonly drawn: string;
    /** Forme trop petite : il faut glisser. */
    readonly drawTooSmall: string;
    /** Tracé à la plume terminé trop tôt. */
    readonly penTooShort: string;
    /** Mesure : `{length}`, `{angle}`, `{dx}`, `{dy}`. */
    readonly measure: string;
  };
}

/** Messages annoncés en français. */
const ANNOUNCE_FR: IEditorLocale["announce"] = {
  tool: "Outil : {tool}",
  selectionNone: "Sélection vide",
  selectionOne: "1 élément sélectionné",
  selectionMany: "{count} éléments sélectionnés",
  anchor: "Ancre {rank} : x {x}, y {y}",
  undo: "Annulé : {label}",
  undoUnlabeled: "Annulé",
  redo: "Rétabli : {label}",
  redoUnlabeled: "Rétabli",
  nothing: "Rien à faire",
  dimension: "Cote : {text}",
  error: "Impossible : {message}",
  calibration: "Deux points choisis : saisissez la distance réelle",
  anchorLocked: "Ancre verrouillée",
  deleted: "Sélection supprimée",
  added: "Pièces ajoutées : {count}",
  copied: "Pièces copiées : {count}",
  moved: "Déplacement : x {x}, y {y}",
  drawn: "{name} : {size}",
  drawTooSmall: "Forme trop petite : faites glisser le pointeur pour la dessiner",
  penTooShort: "Un contour demande au moins trois ancres",
  measure: "{length} · angle {angle}° · x {dx}, y {dy}",
};

/**
 * Locale française de l'éditeur (défaut).
 *
 * @example
 * ```ts
 * EDITOR_LOCALE_FR.announce.selectionMany; // "{count} éléments sélectionnés"
 * ```
 * @since 0.1.0
 */
export const EDITOR_LOCALE_FR: IEditorLocale = {
  canvasLabel: "Éditeur de formes",
  decimalSeparator: ",",
  tools: {
    select: "Sélection",
    "add-anchor": "Ajouter une ancre",
    "delete-anchor": "Supprimer une ancre",
    "convert-anchor": "Convertir une ancre",
    pan: "Main",
    dimension: "Cote",
    calibrate: "Calibrer un calque",
    rectangle: "Rectangle",
    circle: "Cercle",
    polygon: "Polygone",
    pen: "Plume",
    measure: "Mesurer",
  },
  hints: {
    "add-anchor": "Cliquez sur un bord pour y ajouter une ancre",
    "delete-anchor": "Cliquez sur une ancre pour la supprimer",
    "convert-anchor": "Cliquez sur une ancre : coin ou lisse. Glissez pour tirer ses poignées",
    dimension: "Cliquez sur deux ancres",
    calibrate: "Cliquez sur deux points de l'image dont vous connaissez la distance",
    rectangle: "Glissez d'un coin à l'autre. Maj : carré",
    circle: "Glissez depuis le centre",
    polygon: "Glissez du centre vers un sommet",
    pen: "Cliquez pour poser des ancres, glissez pour courber. Entrée ou la première ancre : fermer",
    measure: "Glissez d'un point à l'autre",
  },
  calibrateEmpty:
    "Ajoutez d'abord une image de référence : c'est elle que cet outil met à l'échelle",
  activationHint: "Cliquez dans l'éditeur pour zoomer avec la molette",
  shapes: { rectangle: "Rectangle", circle: "Cercle", polygon: "Polygone", pen: "Tracé" },
  actions: {
    move: "Déplacer",
    delete: "Supprimer",
    duplicate: "Dupliquer",
    cut: "Couper",
    paste: "Coller",
    addPart: "Ajouter une pièce",
    addAnchor: "Ajouter une ancre",
    deleteAnchor: "Supprimer une ancre",
    convertAnchor: "Convertir une ancre",
    addDimension: "Ajouter une cote",
    setDimension: "Modifier une cote",
    calibrate: "Calibrer un calque",
  },
  announce: ANNOUNCE_FR,
};

/** Messages annoncés en anglais. */
const ANNOUNCE_EN: IEditorLocale["announce"] = {
  tool: "Tool: {tool}",
  selectionNone: "Selection cleared",
  selectionOne: "1 item selected",
  selectionMany: "{count} items selected",
  anchor: "Anchor {rank}: x {x}, y {y}",
  undo: "Undone: {label}",
  undoUnlabeled: "Undone",
  redo: "Redone: {label}",
  redoUnlabeled: "Redone",
  nothing: "Nothing to do",
  dimension: "Dimension: {text}",
  error: "Not possible: {message}",
  calibration: "Two points chosen: enter the real distance",
  anchorLocked: "Anchor locked",
  deleted: "Selection deleted",
  added: "Parts added: {count}",
  copied: "Parts copied: {count}",
  moved: "Moved by x {x}, y {y}",
  drawn: "{name}: {size}",
  drawTooSmall: "Shape too small: drag the pointer to draw it",
  penTooShort: "An outline needs at least three anchors",
  measure: "{length} · angle {angle}° · x {dx}, y {dy}",
};

/**
 * Locale anglaise de l'éditeur.
 *
 * @example
 * ```ts
 * EDITOR_LOCALE_EN.announce.selectionOne; // "1 item selected"
 * ```
 * @since 0.1.0
 */
export const EDITOR_LOCALE_EN: IEditorLocale = {
  canvasLabel: "Shape editor",
  decimalSeparator: ".",
  tools: {
    select: "Select",
    "add-anchor": "Add anchor",
    "delete-anchor": "Delete anchor",
    "convert-anchor": "Convert anchor",
    pan: "Hand",
    dimension: "Dimension",
    calibrate: "Calibrate image",
    rectangle: "Rectangle",
    circle: "Circle",
    polygon: "Polygon",
    pen: "Pen",
    measure: "Measure",
  },
  hints: {
    "add-anchor": "Click an edge to add an anchor",
    "delete-anchor": "Click an anchor to delete it",
    "convert-anchor": "Click an anchor: corner or smooth. Drag to pull its handles",
    dimension: "Click two anchors",
    calibrate: "Click two points of the image whose distance you know",
    rectangle: "Drag from corner to corner. Shift: square",
    circle: "Drag from the center",
    polygon: "Drag from the center to a vertex",
    pen: "Click to place anchors, drag to curve. Enter or the first anchor: close",
    measure: "Drag from one point to another",
  },
  calibrateEmpty: "Add a reference image first: this tool sets its scale",
  activationHint: "Click the editor to zoom with the wheel",
  shapes: { rectangle: "Rectangle", circle: "Circle", polygon: "Polygon", pen: "Path" },
  actions: {
    move: "Move",
    delete: "Delete",
    duplicate: "Duplicate",
    cut: "Cut",
    paste: "Paste",
    addPart: "Add part",
    addAnchor: "Add anchor",
    deleteAnchor: "Delete anchor",
    convertAnchor: "Convert anchor",
    addDimension: "Add dimension",
    setDimension: "Edit dimension",
    calibrate: "Calibrate image",
  },
  announce: ANNOUNCE_EN,
};
