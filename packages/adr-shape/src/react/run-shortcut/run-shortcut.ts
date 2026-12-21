import { EMPTY_SELECTION } from "../../selection";
import { vec2 } from "../../vector";
import { stepAnchor } from "../anchor-focus";
import { EEditorTool } from "../editor-tool";
import { finishPen, isPenPending, removePenAnchor } from "../pen-gesture";
import {
  copyParts,
  cutParts,
  deleteSelection,
  duplicateSelection,
  nudgeSelection,
  pasteParts,
  selectAllParts,
} from "../selection-actions";
import type { IShapeEditorStore } from "../shape-editor-store";
import { EShortcutAction } from "../shortcut-action";
import { fitDocument, type IViewSize, zoomCentered } from "../viewport-actions";

/** Facteur des touches de zoom. */
const KEYBOARD_ZOOM_FACTOR = 1.25;

/** Pas des flèches (mm) : normal, avec Maj, avec Alt. */
const NUDGE_STEPS = { normal: 0.1, shift: 1, alt: 10 } as const;

/** Marge maximale de l'ajustement au clavier (pixels). */
const FIT_MARGIN = 24;

/**
 * Contexte d'un raccourci : la zone qui le reçoit et les modificateurs.
 *
 * @internal
 */
export interface IShortcutContext {
  /** Taille de l'élément cible (pixels), pour le zoom centré et l'ajustement. */
  readonly size: IViewSize;
  /** Maj enfoncée. */
  readonly shift: boolean;
  /** Alt enfoncée. */
  readonly alt: boolean;
}

/** Exécute une action ; renvoie vrai si la touche a été consommée. */
type ShortcutHandler = (store: IShapeEditorStore, context: IShortcutContext) => boolean;

/**
 * Gestionnaire qui change d'outil.
 *
 * @param tool - Outil.
 * @returns Le gestionnaire.
 */
function toolHandler(tool: EEditorTool): ShortcutHandler {
  return (store) => {
    store.setTool(tool);
    return true;
  };
}

/**
 * Gestionnaire qui déplace la sélection dans une direction, au pas choisi par les
 * modificateurs.
 *
 * @param x - Composante x de la direction.
 * @param y - Composante y de la direction (y vers le haut).
 * @returns Le gestionnaire.
 */
function nudgeHandler(x: number, y: number): ShortcutHandler {
  return (store, { shift, alt }) => {
    const modified = shift ? NUDGE_STEPS.shift : NUDGE_STEPS.normal;
    const step = alt ? NUDGE_STEPS.alt : modified;
    nudgeSelection(store, vec2(x * step, y * step));
    return true;
  };
}

/**
 * Échap : abandonne le geste en cours (aperçu, aides, calibration en attente), sinon vide la
 * sélection ; sans rien de tout cela, la touche garde son effet par défaut.
 *
 * @param store - Store de l'éditeur.
 * @returns Vrai si quelque chose a été abandonné.
 */
function cancel(store: IShapeEditorStore): boolean {
  const { preview, calibration, guides, selection } = store.getState();
  if (preview !== undefined || calibration !== undefined || guides.length > 0) {
    store.setPreview(undefined);
    store.setGuides([]);
    store.requestCalibration(undefined);
    return true;
  }
  if (selection.length === 0) return false;
  store.setSelection(EMPTY_SELECTION);
  return true;
}

/**
 * Ajuste la vue au document si la zone a une taille, avec une marge réduite pour une petite
 * zone.
 *
 * @param store - Store de l'éditeur.
 * @param context - Contexte du raccourci.
 * @returns Vrai si la vue a été ajustée.
 */
function fit(store: IShapeEditorStore, { size }: IShortcutContext): boolean {
  const smallest = Math.min(size.width, size.height);
  if (!(smallest > 0)) return false;
  fitDocument(store, size, Math.min(FIT_MARGIN, smallest / 4));
  return true;
}

/** Gestionnaire de chaque action. */
const HANDLERS: Readonly<Record<EShortcutAction, ShortcutHandler>> = {
  [EShortcutAction.UNDO]: (store) => {
    if (!removePenAnchor(store)) store.undo();
    return true;
  },
  [EShortcutAction.REDO]: (store) => {
    store.redo();
    return true;
  },
  [EShortcutAction.DELETE]: (store) => {
    if (!removePenAnchor(store)) deleteSelection(store);
    return true;
  },
  [EShortcutAction.DUPLICATE]: (store) => {
    duplicateSelection(store);
    return true;
  },
  [EShortcutAction.COPY]: copyParts,
  [EShortcutAction.CUT]: cutParts,
  [EShortcutAction.PASTE]: pasteParts,
  [EShortcutAction.SELECT_ALL]: (store) => {
    selectAllParts(store);
    return true;
  },
  [EShortcutAction.CANCEL]: cancel,
  [EShortcutAction.CONFIRM]: (store) => {
    if (!isPenPending(store)) return false;
    finishPen(store);
    return true;
  },
  [EShortcutAction.HELP]: (store) => {
    store.setHelpOpen(true);
    return true;
  },
  [EShortcutAction.TOOL_SELECT]: toolHandler(EEditorTool.SELECT),
  [EShortcutAction.TOOL_ADD_ANCHOR]: toolHandler(EEditorTool.ADD_ANCHOR),
  [EShortcutAction.TOOL_DELETE_ANCHOR]: toolHandler(EEditorTool.DELETE_ANCHOR),
  [EShortcutAction.TOOL_CONVERT_ANCHOR]: toolHandler(EEditorTool.CONVERT_ANCHOR),
  [EShortcutAction.TOOL_PAN]: toolHandler(EEditorTool.PAN),
  [EShortcutAction.TOOL_DIMENSION]: toolHandler(EEditorTool.DIMENSION),
  [EShortcutAction.TOOL_CALIBRATE]: toolHandler(EEditorTool.CALIBRATE),
  [EShortcutAction.TOOL_RECTANGLE]: toolHandler(EEditorTool.RECTANGLE),
  [EShortcutAction.TOOL_CIRCLE]: toolHandler(EEditorTool.CIRCLE),
  [EShortcutAction.TOOL_POLYGON]: toolHandler(EEditorTool.POLYGON),
  [EShortcutAction.TOOL_PEN]: toolHandler(EEditorTool.PEN),
  [EShortcutAction.TOOL_MEASURE]: toolHandler(EEditorTool.MEASURE),
  [EShortcutAction.ZOOM_IN]: (store, { size }) => {
    zoomCentered(store, size, KEYBOARD_ZOOM_FACTOR);
    return true;
  },
  [EShortcutAction.ZOOM_OUT]: (store, { size }) => {
    zoomCentered(store, size, 1 / KEYBOARD_ZOOM_FACTOR);
    return true;
  },
  [EShortcutAction.ZOOM_FIT]: fit,
  [EShortcutAction.NUDGE_UP]: nudgeHandler(0, 1),
  [EShortcutAction.NUDGE_DOWN]: nudgeHandler(0, -1),
  [EShortcutAction.NUDGE_LEFT]: nudgeHandler(-1, 0),
  [EShortcutAction.NUDGE_RIGHT]: nudgeHandler(1, 0),
  [EShortcutAction.NEXT_ANCHOR]: (store) => stepAnchor(store, 1),
  [EShortcutAction.PREVIOUS_ANCHOR]: (store) => stepAnchor(store, -1),
};

/**
 * Exécute l'action d'un raccourci sur le store.
 *
 * @param store - Store de l'éditeur.
 * @param action - Action.
 * @param context - Zone cible et modificateurs.
 * @returns Vrai si la touche a été consommée (l'appelant empêche alors son effet par défaut) ;
 * faux pour Tab en bout de parcours ou Échap sans rien à abandonner.
 * @internal
 */
export function runShortcut(
  store: IShapeEditorStore,
  action: EShortcutAction,
  context: IShortcutContext,
): boolean {
  return HANDLERS[action](store, context);
}
