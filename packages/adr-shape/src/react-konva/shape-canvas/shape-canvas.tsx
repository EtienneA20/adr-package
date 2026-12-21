import {
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
  useMemo,
  useRef,
} from "react";

import { ActivationHint, useCanvasActivation } from "../../canvas-activation";
import {
  EEditorTool,
  type IEditorLocale,
  type IUsePointerControllerResult,
  type IShapeEditorStore,
  usePointerController,
  useShapeEditor,
  useShapeEditorStore,
  useShortcuts,
} from "../../react";
import { canvasPointer } from "../canvas-pointer";
import type { ICanvasRenderers } from "../canvas-renderers";
import { CanvasStage, type ICanvasVisibility } from "../canvas-stage";
import { DEFAULT_CANVAS_THEME, type ICanvasTheme } from "../canvas-theme";
import { DEFAULT_RENDERERS } from "../default-renderers";
import { LiveRegion } from "../live-region";
import { useElementSize } from "../use-element-size";
import { useFitOnMount } from "../use-fit-on-mount";
import { useSpacePan } from "../use-space-pan";
import { useWheelZoom } from "../use-wheel-zoom";

/**
 * Propriétés de {@link ShapeCanvas}.
 *
 * @example
 * ```tsx
 * const props: IShapeCanvasProps = { height: 480, show: { rulers: false } };
 * ```
 * @since 0.1.0
 */
export interface IShapeCanvasProps {
  /** Largeur (pixels) ; défaut : celle du parent, suivie par `ResizeObserver`. */
  readonly width?: number;
  /** Hauteur (pixels) ; défaut : celle du parent. */
  readonly height?: number;
  /** Apparence (défaut `DEFAULT_CANVAS_THEME`). */
  readonly theme?: ICanvasTheme;
  /** Rendus qui remplacent ceux par défaut, élément par élément. */
  readonly renderers?: ICanvasRenderers;
  /** Éléments affichés (tous vrais par défaut). */
  readonly show?: {
    /** Grille. */
    readonly grid?: boolean;
    /** Règles graduées. */
    readonly rulers?: boolean;
    /** Problèmes de validation. */
    readonly issues?: boolean;
    /** Cotes. */
    readonly dimensions?: boolean;
    /** Calques de référence. */
    readonly references?: boolean;
    /**
     * Remplissage des pièces par le matériau de leur face haute (couleur, ou carte de couleur à
     * l'échelle réelle) ; sinon `theme.colors.partFill`.
     */
    readonly materials?: boolean;
    /** Mode d'emploi de l'outil choisi, en bas du canevas. */
    readonly hints?: boolean;
  };
  /**
   * Quand la molette zoome et qu'un doigt agit sur le canevas : après un clic ou un appui
   * (`"click"`, défaut : la page défile normalement au-dessus de lui), ou toujours
   * (`"always"`, pour un éditeur qui occupe la page).
   */
  readonly activation?: "click" | "always";
  /** Ajuste la vue au document dès que la taille est connue (défaut vrai). */
  readonly fitOnMount?: boolean;
  /** Nom accessible (défaut : `canvasLabel` de la locale, « Éditeur de formes »). */
  readonly "aria-label"?: string;
  /** Classe CSS du conteneur. */
  readonly className?: string;
}

/** Curseur de chaque outil. */
const CURSORS: Readonly<Record<EEditorTool, CSSProperties["cursor"]>> = {
  [EEditorTool.SELECT]: "default",
  [EEditorTool.ADD_ANCHOR]: "crosshair",
  [EEditorTool.DELETE_ANCHOR]: "crosshair",
  [EEditorTool.CONVERT_ANCHOR]: "crosshair",
  [EEditorTool.PAN]: "grab",
  [EEditorTool.DIMENSION]: "crosshair",
  [EEditorTool.CALIBRATE]: "crosshair",
  [EEditorTool.RECTANGLE]: "crosshair",
  [EEditorTool.CIRCLE]: "crosshair",
  [EEditorTool.POLYGON]: "crosshair",
  [EEditorTool.PEN]: "crosshair",
  [EEditorTool.MEASURE]: "crosshair",
};

/**
 * Éléments affichés, tous vrais par défaut.
 *
 * @param show - Éléments demandés.
 * @returns La visibilité de chaque élément.
 */
function visibilityOf(show: NonNullable<IShapeCanvasProps["show"]>): ICanvasVisibility {
  return {
    grid: show.grid ?? true,
    rulers: show.rulers ?? true,
    issues: show.issues ?? true,
    dimensions: show.dimensions ?? true,
    references: show.references ?? true,
    materials: show.materials ?? true,
  };
}

/**
 * Style du conteneur : taille imposée ou celle du parent, fond du thème, curseur de l'outil,
 * gestes tactiles pris par le canevas une fois actif.
 *
 * @param props - Taille demandée.
 * @param theme - Thème.
 * @param state - Outil, et activation du canevas.
 * @returns Le style.
 */
function containerStyle(
  { width, height }: IShapeCanvasProps,
  theme: ICanvasTheme,
  { tool, active }: { readonly tool: EEditorTool; readonly active: boolean },
): CSSProperties {
  return {
    position: "relative",
    width: width ?? "100%",
    height: height ?? "100%",
    overflow: "hidden",
    touchAction: active ? "none" : "pan-x pan-y",
    background: theme.colors.background,
    cursor: CURSORS[tool],
  };
}

/**
 * Mode d'emploi à montrer : celui d'un canevas inactif, sinon celui de l'outil, tant qu'aucun
 * geste n'a commencé.
 *
 * @param locale - Locale de l'éditeur.
 * @param hinted - La page vient de défiler au-dessus du canevas inactif.
 * @param enabled - Modes d'emploi des outils affichés.
 * @returns Le texte, ou `undefined`.
 */
function useCanvasHint(
  locale: IEditorLocale,
  hinted: boolean,
  enabled: boolean,
): string | undefined {
  const tool = useShapeEditor((state) => state.tool);
  const isBusy = useShapeEditor((state) => state.preview !== undefined);
  const hasReference = useShapeEditor((state) => state.editor.document.references.length > 0);
  if (hinted) return locale.activationHint;
  if (isBusy || !enabled) return undefined;
  return tool === EEditorTool.CALIBRATE && !hasReference
    ? locale.calibrateEmpty
    : locale.hints[tool];
}

/**
 * Gestionnaires Pointer Events du conteneur : conversion en coordonnées du document, focus et
 * capture du pointeur à l'appui.
 *
 * @param pointer - Contrôleur pointeur.
 * @param store - Store de l'éditeur.
 * @returns Les gestionnaires.
 */
function usePointerHandlers(pointer: IUsePointerControllerResult, store: IShapeEditorStore) {
  const { down, move, up, cancel } = pointer;
  return useMemo(() => {
    const input = (event: ReactPointerEvent<HTMLDivElement>) =>
      canvasPointer(event, event.currentTarget, store.getState().viewport);
    return {
      onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => {
        event.currentTarget.focus();
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // Pointeur inconnu du navigateur (événement synthétique) : pas de capture.
        }
        down(input(event));
      },
      onPointerMove: (event: ReactPointerEvent<HTMLDivElement>) => {
        move(input(event));
      },
      onPointerUp: (event: ReactPointerEvent<HTMLDivElement>) => {
        up(input(event));
      },
      onPointerCancel: () => {
        cancel();
      },
    };
  }, [down, move, up, cancel, store]);
}

/**
 * Canevas 2D de l'éditeur (Konva) : calques de la scène (fond, grille, calques de référence,
 * pièces), des annotations (cotes, problèmes), de l'édition (ancres, poignées, aides, aperçus)
 * et des règles graduées, avec une région `aria-live`. Il reçoit les gestes (Pointer Events :
 * souris, stylet, tactile ; molette = zoom après un clic, voir `activation` ; espace maintenu ou
 * bouton du milieu = défilement ; glisser depuis une règle = repère) et les raccourcis clavier
 * une fois focalisé. Doit être sous `ShapeEditorProvider`.
 *
 * @param props - Taille, thème, rendus, éléments affichés et nom accessible.
 * @returns Le canevas.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.
 * @example
 * ```tsx
 * <ShapeEditorProvider document={document}>
 *   <div style={{ height: 480 }}>
 *     <ShapeCanvas />
 *   </div>
 * </ShapeEditorProvider>;
 * ```
 * @since 0.1.0
 */
export function ShapeCanvas(props: IShapeCanvasProps): ReactElement {
  const { width, height, show = {}, fitOnMount = true, className, activation = "click" } = props;
  const store = useShapeEditorStore();
  const ref = useRef<HTMLDivElement>(null);
  const size = useElementSize(ref, width, height);
  const theme = props.theme ?? DEFAULT_CANVAS_THEME;
  const renderers = useMemo(
    () => ({ ...DEFAULT_RENDERERS, ...props.renderers }),
    [props.renderers],
  );
  const tool = useShapeEditor((state) => state.tool);
  const announcement = useShapeEditor((state) => state.announcement);
  const { hitRadius, rulerSize } = theme.sizes;
  const visibility = visibilityOf(show);
  const pointer = usePointerController({ hitRadius, rulerSize: visibility.rulers ? rulerSize : 0 });
  const handlers = usePointerHandlers(pointer, store);
  useShortcuts(ref);
  const { active, hinted } = useCanvasActivation(ref, activation);
  const hint = useCanvasHint(store.locale, hinted, show.hints ?? true);
  useWheelZoom(ref, store, active);
  useSpacePan(ref, store);
  useFitOnMount(size, fitOnMount, rulerSize + 24);
  const visible = size.width > 0 && size.height > 0;
  return (
    <div
      ref={ref}
      role="application"
      aria-label={props["aria-label"] ?? store.locale.canvasLabel}
      // Widget composite (rôle application) : il prend le focus pour les raccourcis clavier.
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={className}
      style={containerStyle(props, theme, { tool, active })}
      {...handlers}
    >
      {visible ? (
        <CanvasStage
          size={size}
          theme={theme}
          renderers={renderers}
          hover={pointer.hover}
          show={visibility}
        />
      ) : null}
      <ActivationHint text={hint} color={theme.colors.part} background={theme.colors.background} />
      <LiveRegion message={announcement} />
    </div>
  );
}
