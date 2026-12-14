import { ESelectionKind, hitTest, type IHit, selectionKey } from "../../selection";
import type { IVec2 } from "../../vector";
import { addAnchorGesture, convertAnchorGesture, deleteAnchorGesture } from "../anchor-gestures";
import { EEditorTool } from "../editor-tool";
import type { GestureFactory, IGesture, IGestureContext } from "../gesture";
import { panGesture } from "../pan-gesture";
import { type IPinchGesture, pinchGesture } from "../pinch-gesture";
import type { IPointerInput } from "../pointer-input";
import { selectGesture } from "../select-gesture";
import type { IShapeEditorStore } from "../shape-editor-store";
import {
  calibrateGesture,
  calibrateHover,
  dimensionGesture,
  dimensionHover,
} from "../two-click-gestures";

/**
 * Options du contrôleur pointeur.
 *
 * @example
 * ```ts
 * const options: IPointerControllerOptions = { hitRadius: 12 }; // écran tactile
 * ```
 * @since 0.1.0
 */
export interface IPointerControllerOptions {
  /** Rayon d'atteinte des ancres, poignées et segments (pixels, défaut 8). */
  readonly hitRadius?: number;
  /** Appelé quand l'élément survolé change (survol d'une souris ou d'un stylet). */
  readonly onHover?: (hit: IHit | undefined) => void;
}

/**
 * Contrôleur pointeur de l'outil actif (D-025) : reçoit les événements en coordonnées du
 * document, aimante, prévisualise et exécute les commandes (un glisser = une entrée
 * d'historique). Deux pointeurs pincent (zoom) et font défiler ; le bouton du milieu fait
 * défiler avec tout outil ; le bouton droit est ignoré.
 *
 * @example
 * ```ts
 * const controller = createPointerController(store);
 * canvas.addEventListener("pointerdown", (event) => controller.down(toInput(event)));
 * ```
 * @since 0.1.0
 */
export interface IPointerController {
  /** Appui d'un pointeur (`pointerdown`). */
  readonly down: (input: IPointerInput) => void;
  /** Mouvement d'un pointeur, appuyé ou non (`pointermove`). */
  readonly move: (input: IPointerInput) => void;
  /** Relâchement d'un pointeur (`pointerup`). */
  readonly up: (input: IPointerInput) => void;
  /** Interruption (`pointercancel`, perte de capture) : le geste en cours est annulé. */
  readonly cancel: () => void;
}

/** Rayon d'atteinte par défaut (pixels). */
const DEFAULT_HIT_RADIUS = 8;

/** Bouton principal, du milieu, droit (`PointerEvent.button`). */
const BUTTON = { MAIN: 0, MIDDLE: 1, SECONDARY: 2 } as const;

/** Geste démarré par chaque outil. */
const TOOL_GESTURES: Readonly<Record<EEditorTool, GestureFactory>> = {
  [EEditorTool.SELECT]: selectGesture,
  [EEditorTool.ADD_ANCHOR]: addAnchorGesture,
  [EEditorTool.DELETE_ANCHOR]: deleteAnchorGesture,
  [EEditorTool.CONVERT_ANCHOR]: convertAnchorGesture,
  [EEditorTool.PAN]: panGesture,
  [EEditorTool.DIMENSION]: dimensionGesture,
  [EEditorTool.CALIBRATE]: calibrateGesture,
};

/** Éléments signalés au survol pour chaque outil (aucun pour la Main et la calibration). */
const HOVER_KINDS: Readonly<Record<EEditorTool, readonly ESelectionKind[]>> = {
  [EEditorTool.SELECT]: Object.values(ESelectionKind),
  [EEditorTool.ADD_ANCHOR]: [ESelectionKind.SEGMENT],
  [EEditorTool.DELETE_ANCHOR]: [ESelectionKind.ANCHOR],
  [EEditorTool.CONVERT_ANCHOR]: [ESelectionKind.ANCHOR],
  [EEditorTool.PAN]: [],
  [EEditorTool.DIMENSION]: [ESelectionKind.ANCHOR],
  [EEditorTool.CALIBRATE]: [],
};

/** Nombre de gestes démarrés, pour des groupes d'historique uniques. */
let gestureCount = 0;

/**
 * Groupe d'historique d'un nouveau geste.
 *
 * @returns Un groupe jamais utilisé.
 */
function nextGroup(): string {
  gestureCount += 1;
  return `pointer-gesture-${String(gestureCount)}`;
}

/**
 * Élément survolé et aperçu des outils à deux clics, pour un pointeur non appuyé.
 *
 * @param store - Store de l'éditeur.
 * @param input - Pointeur.
 * @param tolerance - Tolérance d'atteinte (mm).
 * @returns L'élément survolé, ou `undefined`.
 */
function hoverAt(
  store: IShapeEditorStore,
  input: IPointerInput,
  tolerance: number,
): IHit | undefined {
  const { tool, editor, selection } = store.getState();
  if (tool === EEditorTool.DIMENSION) dimensionHover(store, input, tolerance);
  if (tool === EEditorTool.CALIBRATE) calibrateHover(store, input);
  const kinds = HOVER_KINDS[tool];
  if (kinds.length === 0) return undefined;
  return hitTest(editor.document, input.point, { tolerance, selection, kinds });
}

/**
 * Démarre le geste d'un appui : défilement au bouton du milieu, sinon celui de l'outil actif.
 *
 * @param store - Store de l'éditeur.
 * @param input - Appui.
 * @param hitRadius - Rayon d'atteinte (pixels).
 * @returns Le geste, ou `undefined` pour une action immédiate.
 */
function startGesture(
  store: IShapeEditorStore,
  input: IPointerInput,
  hitRadius: number,
): IGesture | undefined {
  const { viewport, tool } = store.getState();
  const context: IGestureContext = {
    store,
    start: input,
    tolerance: hitRadius / viewport.zoom,
    group: nextGroup(),
  };
  return input.button === BUTTON.MIDDLE ? panGesture(context) : TOOL_GESTURES[tool](context);
}

/**
 * Clé d'un élément survolé, pour ne prévenir que d'un changement.
 *
 * @param hit - Élément survolé.
 * @returns La clé (vide sans élément).
 */
function hoverKey(hit: IHit | undefined): string {
  return hit ? selectionKey(hit.item) : "";
}

/**
 * Crée le contrôleur pointeur d'un store, sans React : pour un rendu maison (SVG, Canvas 2D,
 * WebGL) ou des tests. `usePointerController` l'enveloppe pour un composant.
 *
 * @param store - Store de l'éditeur.
 * @param options - Rayon d'atteinte et suivi du survol.
 * @returns Le contrôleur.
 * @example
 * ```ts
 * const controller = createPointerController(store, { onHover: setHover });
 * controller.down(input);
 * controller.move({ ...input, point: vec2(12, 4) });
 * controller.up({ ...input, point: vec2(12, 4) });
 * ```
 * @since 0.1.0
 */
export function createPointerController(
  store: IShapeEditorStore,
  options: IPointerControllerOptions = {},
): IPointerController {
  const { hitRadius = DEFAULT_HIT_RADIUS, onHover } = options;
  const pointers = new Map<number, IVec2>();
  let gesture: IGesture | undefined;
  let pinch: IPinchGesture | undefined;
  let hover: IHit | undefined;
  const tolerance = (): number => hitRadius / store.getState().viewport.zoom;
  const setHover = (next: IHit | undefined): void => {
    if (hoverKey(next) === hoverKey(hover)) return;
    hover = next;
    onHover?.(next);
  };
  const stopGesture = (): void => {
    gesture?.cancel();
    gesture = undefined;
  };
  return {
    down: (input) => {
      if (input.button === BUTTON.SECONDARY) return;
      pointers.set(input.pointerId, input.screen);
      if (pointers.size === 2) {
        stopGesture();
        pinch = pinchGesture(store, pointers);
      }
      if (pointers.size > 1 || pinch) return;
      setHover(undefined);
      gesture = startGesture(store, input, hitRadius);
    },
    move: (input) => {
      if (!pointers.has(input.pointerId)) {
        setHover(hoverAt(store, input, tolerance()));
        return;
      }
      pointers.set(input.pointerId, input.screen);
      if (pinch) pinch.move(pointers);
      else gesture?.move(input);
    },
    up: (input) => {
      if (!pointers.delete(input.pointerId)) return;
      if (pinch) {
        if (pointers.size === 0) pinch = undefined;
        return;
      }
      const ended = gesture;
      gesture = undefined;
      ended?.up(input);
    },
    cancel: () => {
      pointers.clear();
      pinch = undefined;
      stopGesture();
    },
  };
}
