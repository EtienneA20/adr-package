/**
 * Apparence du canevas de l'éditeur (`ShapeCanvas`) : couleurs CSS, tailles en pixels et
 * police. Aucune couleur n'est écrite en dur dans les rendus ; `/mui` dérive ce thème de celui
 * de MUI.
 *
 * @example
 * ```tsx
 * const theme: ICanvasTheme = {
 *   ...DEFAULT_CANVAS_THEME,
 *   colors: { ...DEFAULT_CANVAS_THEME.colors, selection: "#0b7285" },
 * };
 * <ShapeCanvas theme={theme} />;
 * ```
 * @since 0.1.0
 */
export interface ICanvasTheme {
  /** Couleurs (toute valeur CSS acceptée par le canevas). */
  readonly colors: {
    /** Fond. */
    readonly background: string;
    /** Lignes secondaires de la grille. */
    readonly grid: string;
    /** Lignes principales de la grille. */
    readonly gridMajor: string;
    /** Contour d'une pièce. */
    readonly part: string;
    /** Remplissage d'une pièce. */
    readonly partFill: string;
    /** Contour d'une pièce verrouillée. */
    readonly partLocked: string;
    /** Sélection (contours, ancres sélectionnées, rectangle de sélection). */
    readonly selection: string;
    /** Élément survolé. */
    readonly hover: string;
    /** Contour d'une ancre. */
    readonly anchor: string;
    /** Remplissage d'une ancre non sélectionnée. */
    readonly anchorFill: string;
    /** Poignées. */
    readonly handle: string;
    /** Aides d'aimantation et aperçus de geste. */
    readonly guide: string;
    /** Cotes. */
    readonly dimension: string;
    /** Fond des règles. */
    readonly ruler: string;
    /** Graduations et textes des règles. */
    readonly rulerText: string;
    /** Problème bloquant. */
    readonly error: string;
    /** Avertissement. */
    readonly warning: string;
    /** Cadre d'un calque de référence. */
    readonly referenceFrame: string;
    /** Axe de symétrie actif. */
    readonly symmetryAxis: string;
  };
  /** Tailles (pixels). */
  readonly sizes: {
    /** Côté d'une ancre. */
    readonly anchor: number;
    /** Diamètre de l'extrémité d'une poignée. */
    readonly handle: number;
    /** Épaisseur des contours. */
    readonly strokeWidth: number;
    /** Épaisseur des contours sélectionnés. */
    readonly selectionWidth: number;
    /** Rayon d'atteinte du pointeur (ancres, poignées, segments). */
    readonly hitRadius: number;
    /** Taille des textes (cotes, règles). */
    readonly fontSize: number;
    /** Épaisseur des règles. */
    readonly rulerSize: number;
  };
  /** Police des textes. */
  readonly fontFamily: string;
}

/** Tailles communes aux thèmes fournis. */
const SIZES: ICanvasTheme["sizes"] = Object.freeze({
  anchor: 7,
  handle: 6,
  strokeWidth: 1.5,
  selectionWidth: 2.5,
  hitRadius: 8,
  fontSize: 11,
  rulerSize: 20,
});

/** Police commune aux thèmes fournis. */
const FONT_FAMILY = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

/**
 * Thème clair et neutre du canevas, utilisé par défaut.
 *
 * @example
 * ```tsx
 * <ShapeCanvas theme={DEFAULT_CANVAS_THEME} />;
 * ```
 * @since 0.1.0
 */
export const DEFAULT_CANVAS_THEME: ICanvasTheme = Object.freeze({
  colors: Object.freeze({
    background: "#faf9f7",
    grid: "#ece9e4",
    gridMajor: "#d8d3cc",
    part: "#2e2a26",
    partFill: "rgba(46, 42, 38, 0.06)",
    partLocked: "#9b948c",
    selection: "#6b4fbb",
    hover: "#9d86e0",
    anchor: "#2e2a26",
    anchorFill: "#ffffff",
    handle: "#6b4fbb",
    guide: "#d9480f",
    dimension: "#1c6e8c",
    ruler: "#f1eee9",
    rulerText: "#5c554e",
    error: "#c92a2a",
    warning: "#e67700",
    referenceFrame: "#a39b92",
    symmetryAxis: "#1c6e8c",
  }),
  sizes: SIZES,
  fontFamily: FONT_FAMILY,
});

/**
 * Thème sombre du canevas.
 *
 * @example
 * ```tsx
 * <ShapeCanvas theme={dark ? DARK_CANVAS_THEME : DEFAULT_CANVAS_THEME} />;
 * ```
 * @since 0.1.0
 */
export const DARK_CANVAS_THEME: ICanvasTheme = Object.freeze({
  colors: Object.freeze({
    background: "#1c1a18",
    grid: "#2a2724",
    gridMajor: "#3a3632",
    part: "#ece8e3",
    partFill: "rgba(236, 232, 227, 0.07)",
    partLocked: "#7d766e",
    selection: "#a78bfa",
    hover: "#c4b5fd",
    anchor: "#ece8e3",
    anchorFill: "#1c1a18",
    handle: "#a78bfa",
    guide: "#ff8a4c",
    dimension: "#66c2e0",
    ruler: "#24211f",
    rulerText: "#b8b0a7",
    error: "#ff6b6b",
    warning: "#ffa94d",
    referenceFrame: "#6f6861",
    symmetryAxis: "#66c2e0",
  }),
  sizes: SIZES,
  fontFamily: FONT_FAMILY,
});
