import type { IPath } from "../../path";
import type { IVec2 } from "../../vector";

/**
 * Types d'aperçu dessinés pendant un geste.
 *
 * @example
 * ```ts
 * if (state.preview?.kind === EEditorPreviewKind.MARQUEE) drawRect(state.preview);
 * ```
 * @since 0.1.0
 */
export const EEditorPreviewKind = {
  /** Rectangle de sélection. */
  MARQUEE: "marquee",
  /** Cote en cours de création (premier point posé). */
  DIMENSION: "dimension",
  /** Mesure de calibration en cours (premier point posé). */
  CALIBRATE: "calibrate",
  /** Forme dessinée (rectangle, cercle, polygone) : `path`. */
  SHAPE: "shape",
  /** Tracé à la plume en cours : `path`, ouvert, jusqu'au pointeur `to`. */
  PEN: "pen",
  /** Mesure entre deux points, affichée jusqu'au geste suivant. */
  MEASURE: "measure",
} as const;

/** Valeur possible de {@link EEditorPreviewKind}. */
export type EEditorPreviewKind = (typeof EEditorPreviewKind)[keyof typeof EEditorPreviewKind];

/**
 * Aperçu d'un geste en cours, dans le repère du document : le canevas le dessine, rien n'est
 * encore dans le document.
 *
 * @example
 * ```ts
 * const preview: IEditorPreview = { kind: EEditorPreviewKind.MARQUEE, from, to };
 * ```
 * @since 0.1.0
 */
export interface IEditorPreview {
  /** Type d'aperçu. */
  readonly kind: EEditorPreviewKind;
  /** Point de départ (mm). */
  readonly from: IVec2;
  /** Point courant (mm). */
  readonly to: IVec2;
  /** Tracé de la forme ou de la plume (mm). */
  readonly path?: IPath;
  /** Dimensions à afficher près du point courant (« 40 mm × 20 mm »). */
  readonly text?: string;
}

/**
 * Calibration en attente : deux points choisis sur un calque, la distance réelle reste à
 * saisir par l'application (`useReferenceImages().calibrate`).
 *
 * @example
 * ```ts
 * const { calibration } = store.getState();
 * if (calibration) openDistanceDialog(calibration);
 * ```
 * @since 0.1.0
 */
export interface ICalibrationRequest {
  /** Identifiant du calque. */
  readonly referenceId: string;
  /** Premier point (pixels de l'image). */
  readonly a: IVec2;
  /** Second point (pixels de l'image). */
  readonly b: IVec2;
}
