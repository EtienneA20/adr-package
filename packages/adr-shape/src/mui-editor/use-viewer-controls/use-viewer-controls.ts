import { downloadBlob } from "@etiennea20/adr-react";
import { useCallback, useMemo, useRef, useState } from "react";

import { EViewPreset, EViewProjection, type IViewOrientation } from "../../view-options";
import { createOrientationSource, type IOrientationSource } from "../orientation-source";

/**
 * Actions de la visionneuse utilisées par les commandes : la `ref` de `ShapeViewer`
 * (`/react-three`) les fournit.
 *
 * @example
 * ```ts
 * const actions: IViewerActions = viewerHandle;
 * actions.setView(EViewPreset.TOP);
 * ```
 * @since 0.3.0
 */
export interface IViewerActions {
  /** Montre une vue prédéfinie. */
  readonly setView: (view: EViewPreset) => void;
  /** Recadre la pièce sans changer l'angle de vue. */
  readonly recenter: () => void;
  /** Image de la vue courante, ou d'une vue prédéfinie. */
  readonly capture: (options?: {
    readonly width?: number;
    readonly height?: number;
    readonly view?: EViewPreset;
  }) => Promise<Blob>;
}

/**
 * État et actions des commandes 3D, à donner à `ViewerControls`.
 *
 * @example
 * ```tsx
 * const { controls } = useViewerControls();
 * controls.setView(EViewPreset.TOP);
 * ```
 * @since 0.3.0
 */
export interface IViewerControlsState {
  /** Vue prédéfinie montrée, `undefined` après une rotation libre. */
  readonly view: EViewPreset | undefined;
  /** Vrai dès que la vue a changé une fois : l'indication du geste n'est plus utile. */
  readonly moved: boolean;
  /** Projection. */
  readonly projection: EViewProjection;
  /** Contours affichés. */
  readonly edges: boolean;
  /** Ombre au sol affichée. */
  readonly shadows: boolean;
  /** Orientation de la caméra, pour le cube de vue. */
  readonly orientation: IOrientationSource;
  /** Montre une vue prédéfinie. */
  readonly setView: (view: EViewPreset) => void;
  /** Change la projection. */
  readonly setProjection: (projection: EViewProjection) => void;
  /** Affiche ou masque les contours. */
  readonly setEdges: (edges: boolean) => void;
  /** Affiche ou masque l'ombre au sol. */
  readonly setShadows: (shadows: boolean) => void;
  /** Signale le plein écran (appelée par `ViewerControls`) : la molette y agit sans clic. */
  readonly setFullscreen: (fullscreen: boolean) => void;
  /** Recadre la pièce. */
  readonly recenter: () => void;
  /** Enregistre une image de la vue. */
  readonly save: () => void;
  /** Image d'une vue prédéfinie, pour une vignette (`undefined` si la scène n'est pas prête). */
  readonly picture: (view: EViewPreset) => Promise<Blob | undefined>;
}

/**
 * Props à étaler sur `ShapeViewer` pour le relier aux commandes.
 *
 * @example
 * ```tsx
 * const { viewerProps } = useViewerControls();
 * <ShapeViewer document={document} {...viewerProps} />;
 * ```
 * @since 0.3.0
 */
export interface IControlledViewerProps {
  /** Reçoit les actions de la visionneuse. */
  readonly ref: (actions: IViewerActions | null) => void;
  /** Hauteur : toute celle du cadre de `ViewerControls`. */
  readonly height: "100%";
  /** Vue de départ. */
  readonly defaultView: EViewPreset;
  /** Projection. */
  readonly projection: EViewProjection;
  /** Contours affichés. */
  readonly edges: boolean;
  /** Ombre au sol affichée. */
  readonly shadows: boolean;
  /** Molette et doigt : après un clic, ou toujours en plein écran. */
  readonly activation: "click" | "always";
  /** Suit la vue. */
  readonly onViewChange: (view: EViewPreset | undefined) => void;
  /** Suit l'orientation. */
  readonly onOrientationChange: (orientation: IViewOrientation) => void;
}

/**
 * Options de {@link useViewerControls}.
 *
 * @example
 * ```ts
 * const options: IUseViewerControlsOptions = { defaultEdges: true, fileName: "plaque" };
 * ```
 * @since 0.3.0
 */
export interface IUseViewerControlsOptions {
  /** Vue de départ (trois quarts par défaut). */
  readonly defaultView?: EViewPreset;
  /** Projection de départ (perspective par défaut). */
  readonly defaultProjection?: EViewProjection;
  /** Contours affichés au départ (non par défaut). */
  readonly defaultEdges?: boolean;
  /** Ombre au sol affichée au départ (oui par défaut). */
  readonly defaultShadows?: boolean;
  /** Nom de l'image enregistrée, sans extension (« apercu » par défaut). */
  readonly fileName?: string;
  /** Taille de l'image enregistrée (pixels, défaut 1600 × 1000). */
  readonly captureSize?: { readonly width: number; readonly height: number };
  /** Reçoit l'image au lieu de la télécharger. */
  readonly onCapture?: (image: Blob) => void;
}

/**
 * Résultat de {@link useViewerControls}.
 *
 * @example
 * ```tsx
 * const { controls, viewerProps }: IUseViewerControlsResult = useViewerControls();
 * ```
 * @since 0.3.0
 */
export interface IUseViewerControlsResult {
  /** À donner à `ViewerControls`. */
  readonly controls: IViewerControlsState;
  /** À étaler sur `ShapeViewer`. */
  readonly viewerProps: IControlledViewerProps;
}

/** Taille d'une vignette (pixels) : le double de sa taille affichée, pour les écrans denses. */
const PICTURE_SIZE = { width: 320, height: 160 } as const;

/** Taille de l'image enregistrée : nette à l'écran comme dans un document, quel que soit le cadre. */
const CAPTURE_SIZE = { width: 1600, height: 1000 } as const;

/**
 * Réglages d'affichage de la vue.
 *
 * @param options - Réglages de départ.
 * @returns Les réglages et leurs changements.
 */
function useDisplaySettings(
  options: IUseViewerControlsOptions,
): Pick<
  IViewerControlsState,
  "projection" | "edges" | "shadows" | "setProjection" | "setEdges" | "setShadows"
> {
  const [projection, setProjection] = useState<EViewProjection>(
    options.defaultProjection ?? EViewProjection.PERSPECTIVE,
  );
  const [edges, setEdges] = useState(options.defaultEdges ?? false);
  const [shadows, setShadows] = useState(options.defaultShadows ?? true);
  return { projection, edges, shadows, setProjection, setEdges, setShadows };
}

/**
 * Relie une visionneuse 3D à ses commandes : `viewerProps` s'étale sur `ShapeViewer`
 * (`/react-three`), `controls` se donne à `ViewerControls`. À utiliser dès qu'un aperçu 3D est
 * manipulé par un utilisateur ; pour un aperçu figé, `ShapeViewer` suffit. Le hook ne dépend
 * pas de three.js, et la rotation ne rend pas l'application à chaque image.
 *
 * @param options - Voir {@link IUseViewerControlsOptions}.
 * @returns Les commandes et les props de la visionneuse.
 * @example
 * ```tsx
 * const { controls, viewerProps } = useViewerControls({ fileName: "plaque" });
 * return (
 *   <ViewerControls controls={controls} title="Plaque percée" height={480}>
 *     <ShapeViewer document={document} {...viewerProps} />
 *   </ViewerControls>
 * );
 * ```
 * @since 0.3.0
 */
export function useViewerControls(
  options: IUseViewerControlsOptions = {},
): IUseViewerControlsResult {
  const { defaultView = EViewPreset.THREE_QUARTER, fileName = "apercu", onCapture } = options;
  const { width, height } = options.captureSize ?? CAPTURE_SIZE;
  const viewer = useRef<IViewerActions>(null);
  const [orientation] = useState(createOrientationSource);
  const [view, setView] = useState<EViewPreset | undefined>(defaultView);
  const [moved, setMoved] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const settings = useDisplaySettings(options);
  // Références stables : `ShapeViewer` et les vignettes ne se relancent pas à chaque rendu.
  const actions = useMemo(
    () => ({
      setFullscreen,
      setView: (next: EViewPreset) => viewer.current?.setView(next),
      recenter: () => viewer.current?.recenter(),
      picture: async (preset: EViewPreset) => {
        try {
          return await viewer.current?.capture({ ...PICTURE_SIZE, view: preset });
        } catch {
          return undefined; // Scène pas encore prête : la vignette garde son seul nom.
        }
      },
    }),
    [],
  );
  const wiring = useMemo(
    () => ({
      ref: (next: IViewerActions | null) => {
        viewer.current = next;
      },
      onOrientationChange: orientation.set,
      onViewChange: (next: EViewPreset | undefined) => {
        setView(next);
        setMoved(true);
      },
    }),
    [orientation],
  );
  const save = useCallback(() => {
    void viewer.current?.capture({ width, height }).then((image) => {
      if (onCapture) onCapture(image);
      else downloadBlob(image, `${fileName}.png`);
    });
  }, [onCapture, fileName, width, height]);
  const { projection, edges, shadows } = settings;
  return {
    controls: { ...actions, ...settings, orientation, view, moved, save },
    viewerProps: {
      ...wiring,
      height: "100%",
      defaultView,
      projection,
      edges,
      shadows,
      activation: fullscreen ? "always" : "click",
    },
  };
}
