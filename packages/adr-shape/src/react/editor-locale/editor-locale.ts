import type { EEditorTool } from "../editor-tool";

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
  /** Libellés des entrées d'historique produites par l'éditeur. */
  readonly actions: {
    /** Déplacement de la sélection. */
    readonly move: string;
    /** Suppression de la sélection. */
    readonly delete: string;
    /** Duplication de la sélection. */
    readonly duplicate: string;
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
  },
  actions: {
    move: "Déplacer",
    delete: "Supprimer",
    duplicate: "Dupliquer",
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
  },
  actions: {
    move: "Move",
    delete: "Delete",
    duplicate: "Duplicate",
    addAnchor: "Add anchor",
    deleteAnchor: "Delete anchor",
    convertAnchor: "Convert anchor",
    addDimension: "Add dimension",
    setDimension: "Edit dimension",
    calibrate: "Calibrate image",
  },
  announce: ANNOUNCE_EN,
};
