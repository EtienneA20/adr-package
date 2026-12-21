import { type CSSProperties, type ReactElement, type RefObject, useRef } from "react";

import {
  ActivationHint,
  type CanvasActivation,
  useCanvasActivation,
  useFullscreen,
} from "../../canvas-activation";

/** Indication par défaut. */
const DEFAULT_HINT = "Cliquez pour zoomer et tourner la vue";

/**
 * Réglages du cadre, parmi les propriétés de `ShapeViewer`.
 *
 * @internal
 */
export interface IViewerFrameOptions {
  /** Hauteur hors plein écran. */
  readonly height?: number | string;
  /** Fond. */
  readonly background?: string;
  /** Activation par un clic, ou permanente. */
  readonly activation?: CanvasActivation;
  /** Indication affichée au-dessus de la visionneuse inactive. */
  readonly activationHint?: string;
  /** Style ajouté au cadre. */
  readonly style?: CSSProperties;
  /** Annonce du plein écran. */
  readonly onFullscreenChange?: (fullscreen: boolean) => void;
}

/**
 * Cadre de la visionneuse : élément, activation et plein écran.
 *
 * @internal
 */
export interface IUseViewerFrameResult {
  /** À poser sur l'élément de la visionneuse. */
  readonly container: RefObject<HTMLDivElement | null>;
  /** Style de cet élément. */
  readonly style: CSSProperties;
  /** Le canevas prend la molette et les gestes à un doigt. */
  readonly active: boolean;
  /** Indication, à rendre par-dessus le canevas. */
  readonly hint: ReactElement;
  /** Bascule le plein écran. */
  readonly toggleFullscreen: () => Promise<void>;
}

/**
 * Cadre de `ShapeViewer` : taille, plein écran (toujours actif, sur un fond opaque) et
 * activation par un clic.
 *
 * @param options - Réglages.
 * @returns Le cadre.
 * @internal
 */
export function useViewerFrame(options: IViewerFrameOptions): IUseViewerFrameResult {
  const { height = 400, background, activation = "click" } = options;
  const container = useRef<HTMLDivElement>(null);
  const { fullscreen, toggle } = useFullscreen(container, options.onFullscreenChange);
  const { active, hinted } = useCanvasActivation(container, fullscreen ? "always" : activation);
  return {
    container,
    active,
    toggleFullscreen: toggle,
    hint: <ActivationHint text={hinted ? (options.activationHint ?? DEFAULT_HINT) : undefined} />,
    style: {
      position: "relative",
      width: "100%",
      height,
      ...options.style,
      ...(fullscreen ? { height: "100%" } : {}),
      // Une visionneuse transparente serait noire en plein écran.
      ...(fullscreen ? { background: background ?? "Canvas" } : {}),
    },
  };
}
