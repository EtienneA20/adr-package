import type { ShapeCommand } from "../../command";
import type { IIdOptions } from "../../create";
import type { IShapeDocument } from "../../document";
import { createEditorState, execute, type IExecuteOptions, redo, undo } from "../../history";
import { idGeneratorOf } from "../../id";
import {
  EMPTY_SELECTION,
  type IShapeClipboard,
  pruneSelection,
  type Selection,
} from "../../selection";
import type { ISnapGuide } from "../../snap";
import { type ISymmetryAxis, symmetricCommand } from "../../symmetry";
import { vec2 } from "../../vector";
import { DEFAULT_DRAW_SETTINGS, type IDrawSettings } from "../draw-settings";
import { EDITOR_LOCALE_FR, type IEditorLocale } from "../editor-locale";
import type { ICalibrationRequest, IEditorPreview } from "../editor-preview";
import { EEditorTool } from "../editor-tool";
import { fillTemplate, historyMessage, selectionMessage } from "../locale-message";
import type { IRulerGuide } from "../ruler-guide";
import type { IShapeEditorState } from "../shape-editor-state";
import { DEFAULT_SNAP_SETTINGS, type ISnapSettings } from "../snap-settings";
import type { IViewport } from "../viewport";

/**
 * Store de l'éditeur : état externe à React (D-023), lu par sélecteurs
 * (`useSyncExternalStore`) pour qu'un mouvement de pointeur ne rende que ce qui change.
 *
 * @example
 * ```ts
 * const store = createShapeEditorStore(document);
 * store.execute(command, { label: "Déplacer" });
 * store.undo();
 * ```
 * @since 0.1.0
 */
export interface IShapeEditorStore {
  /** Locale des textes annoncés. */
  readonly locale: IEditorLocale;
  /** Générateur d'identifiants des éléments créés (ancres, cotes, copies). */
  readonly createId: () => string;
  /** État courant. */
  readonly getState: () => IShapeEditorState;
  /** Abonne un écouteur, appelé après chaque changement ; renvoie le désabonnement. */
  readonly subscribe: (listener: () => void) => () => void;
  /**
   * Applique une commande et l'enregistre dans l'historique ; la sélection est nettoyée de ce
   * qui a disparu. Lève l'erreur de la commande (`ShapeError`) sans changer l'état.
   */
  readonly execute: (command: ShapeCommand, options?: IExecuteOptions) => void;
  /** Annule la dernière entrée d'historique (et l'annonce). */
  readonly undo: () => void;
  /** Rétablit la dernière entrée annulée (et l'annonce). */
  readonly redo: () => void;
  /** Remplace la sélection (et annonce le nombre d'éléments). */
  readonly setSelection: (selection: Selection) => void;
  /**
   * Change d'outil : l'aperçu et les aides en cours sont effacés. La Main garde l'aperçu, pour
   * faire défiler la vue au milieu d'un tracé.
   */
  readonly setTool: (tool: EEditorTool) => void;
  /** Remplace la vue. */
  readonly setViewport: (viewport: IViewport) => void;
  /** Modifie les réglages d'aimantation. */
  readonly setSnapping: (settings: Partial<ISnapSettings>) => void;
  /** Modifie les réglages des outils de dessin. */
  readonly setDrawing: (settings: Partial<IDrawSettings>) => void;
  /** Remplace les repères tirés des règles. */
  readonly setRulerGuides: (guides: readonly IRulerGuide[]) => void;
  /** Remplace les pièces copiées (Ctrl+C) : les mêmes peuvent servir à un autre éditeur. */
  readonly setClipboard: (clipboard: IShapeClipboard | undefined) => void;
  /** Ouvre ou ferme l'aide des raccourcis. */
  readonly setHelpOpen: (open: boolean) => void;
  /** Remplace les aides d'aimantation affichées (contrôleurs de gestes). */
  readonly setGuides: (guides: readonly ISnapGuide[]) => void;
  /** Remplace l'aperçu du geste en cours (contrôleurs de gestes). */
  readonly setPreview: (preview: IEditorPreview | undefined) => void;
  /** Ouvre (et annonce) ou ferme une calibration en attente de sa distance. */
  readonly requestCalibration: (request: ICalibrationRequest | undefined) => void;
  /** Annonce un message dans la région `aria-live`. */
  readonly announce: (message: string) => void;
  /**
   * Active (ou coupe, avec `undefined`) l'édition symétrique : `execute` complète alors chaque
   * commande par `symmetricCommand`.
   */
  readonly setSymmetry: (symmetry: ISymmetryAxis | undefined) => void;
  /** Ouvre un autre document : historique, sélection, aperçu et calibration sont vidés. */
  readonly replaceDocument: (document: IShapeDocument) => void;
}

/**
 * Options de `createShapeEditorStore`.
 *
 * @example
 * ```ts
 * const options: ICreateShapeEditorStoreOptions = { historyLimit: 200, onDocumentChange: save };
 * ```
 * @since 0.1.0
 */
export interface ICreateShapeEditorStoreOptions extends IIdOptions {
  /** Nombre maximal d'entrées d'historique (défaut 100). */
  readonly historyLimit?: number;
  /** Textes affichés et annoncés (défaut `EDITOR_LOCALE_FR`). */
  readonly locale?: IEditorLocale;
  /** Vue initiale (défaut : 4 px par mm, origine en haut à gauche ; `ShapeCanvas` ajuste). */
  readonly viewport?: IViewport;
  /** Outil initial (défaut `SELECT`). */
  readonly tool?: EEditorTool;
  /** Réglages d'aimantation initiaux (complètent `DEFAULT_SNAP_SETTINGS`). */
  readonly snapping?: Partial<ISnapSettings>;
  /** Réglages de dessin initiaux (complètent `DEFAULT_DRAW_SETTINGS`). */
  readonly drawing?: Partial<IDrawSettings>;
  /** Repères affichés au départ. */
  readonly rulerGuides?: readonly IRulerGuide[];
  /** Appelé après chaque changement du document (sauvegarde, synchronisation). */
  readonly onDocumentChange?: (document: IShapeDocument) => void;
  /** Axe de symétrie actif au départ. */
  readonly symmetry?: ISymmetryAxis;
}

/** Vue initiale par défaut. */
const DEFAULT_VIEWPORT: IViewport = { zoom: 4, offset: vec2(0, 0) };

/** Conteneur d'état partagé par les actions du store. */
interface IStateContainer {
  /** État courant. */
  readonly get: () => IShapeEditorState;
  /** Applique des changements et prévient les abonnés. */
  readonly update: (changes: Partial<IShapeEditorState>) => void;
  /** Abonnés. */
  readonly listeners: Set<() => void>;
}

/**
 * Conteneur d'état : un seul objet remplacé à chaque changement, abonnés prévenus après, puis
 * rappel de changement du document.
 *
 * @param initial - État initial.
 * @param onDocumentChange - Rappel de changement du document.
 * @returns Le conteneur.
 */
function stateContainer(
  initial: IShapeEditorState,
  onDocumentChange: ((document: IShapeDocument) => void) | undefined,
): IStateContainer {
  let state = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => state,
    listeners,
    update: (changes) => {
      const previous = state.editor.document;
      state = { ...state, ...changes };
      listeners.forEach((listener) => {
        listener();
      });
      if (state.editor.document !== previous) onDocumentChange?.(state.editor.document);
    },
  };
}

/** Actions du store qui touchent au document et à son historique. */
type DocumentActions = Pick<IShapeEditorStore, "execute" | "undo" | "redo" | "replaceDocument">;

/**
 * Actions sur le document : la sélection est nettoyée après chaque changement.
 *
 * @param container - Conteneur d'état.
 * @param locale - Locale des annonces.
 * @param historyOptions - Limite de l'historique.
 * @returns Les actions.
 */
function documentActions(
  { get, update }: IStateContainer,
  locale: IEditorLocale,
  historyOptions: { readonly limit?: number },
): DocumentActions {
  const withEditor = (editor: IShapeEditorState["editor"], announcement: string): void => {
    update({ editor, selection: pruneSelection(editor.document, get().selection), announcement });
  };
  return {
    execute: (command, options) => {
      const { editor, symmetry, announcement } = get();
      const effective = symmetry ? symmetricCommand(editor.document, command, symmetry) : command;
      withEditor(execute(editor, effective, options), announcement);
    },
    undo: () => {
      const entry = get().editor.history.past.at(-1);
      const message = entry ? historyMessage(locale, "undo", entry.label) : locale.announce.nothing;
      withEditor(undo(get().editor), message);
    },
    redo: () => {
      const [entry] = get().editor.history.future;
      const message = entry ? historyMessage(locale, "redo", entry.label) : locale.announce.nothing;
      withEditor(redo(get().editor), message);
    },
    replaceDocument: (document) => {
      update({
        editor: createEditorState(document, historyOptions),
        selection: EMPTY_SELECTION,
        guides: [],
        preview: undefined,
        calibration: undefined,
      });
    },
  };
}

/** Actions du store qui touchent aux réglages de la session. */
type SettingActions = Pick<
  IShapeEditorStore,
  | "setViewport"
  | "setSnapping"
  | "setDrawing"
  | "setRulerGuides"
  | "setClipboard"
  | "setHelpOpen"
  | "setSymmetry"
>;

/**
 * Actions sur les réglages de la session : vue, aimantation, dessin, repères, presse-papiers.
 *
 * @param container - Conteneur d'état.
 * @returns Les actions.
 */
function settingActions({ get, update }: IStateContainer): SettingActions {
  return {
    setViewport: (viewport) => {
      update({ viewport });
    },
    setSnapping: (settings) => {
      update({ snapping: { ...get().snapping, ...settings } });
    },
    setDrawing: (settings) => {
      update({ drawing: { ...get().drawing, ...settings } });
    },
    setRulerGuides: (rulerGuides) => {
      update({ rulerGuides });
    },
    setClipboard: (clipboard) => {
      update({ clipboard });
    },
    setHelpOpen: (helpOpen) => {
      update({ helpOpen });
    },
    setSymmetry: (symmetry) => {
      update({ symmetry });
    },
  };
}

/** Actions du store qui touchent à l'interface (sélection, outil, aides). */
type InterfaceActions = Omit<
  IShapeEditorStore,
  keyof DocumentActions | keyof SettingActions | "locale" | "createId" | "getState" | "subscribe"
>;

/**
 * Actions sur l'interface.
 *
 * @param container - Conteneur d'état.
 * @param locale - Locale des annonces.
 * @returns Les actions.
 */
function interfaceActions(
  { get, update }: IStateContainer,
  locale: IEditorLocale,
): InterfaceActions {
  return {
    setSelection: (selection) => {
      if (selection === get().selection) return;
      update({ selection, announcement: selectionMessage(locale, selection.length) });
    },
    setTool: (tool) => {
      if (tool === get().tool) return;
      const announcement = fillTemplate(locale.announce.tool, { tool: locale.tools[tool] });
      // La Main ne coupe pas un tracé ou une cote en cours : on y revient après avoir défilé.
      const { preview, tool: previous } = get();
      const owner = tool === EEditorTool.PAN ? previous : tool;
      const isKept = preview?.kind === owner;
      update({ tool, guides: [], preview: isKept ? preview : undefined, announcement });
    },
    setGuides: (guides) => {
      if (guides.length === 0 && get().guides.length === 0) return;
      update({ guides });
    },
    setPreview: (preview) => {
      update({ preview });
    },
    requestCalibration: (request) => {
      const announcement = request ? locale.announce.calibration : get().announcement;
      update({ calibration: request, announcement });
    },
    announce: (announcement) => {
      update({ announcement });
    },
  };
}

/**
 * Crée le store d'un éditeur pour un document. À créer une fois (hors rendu, ou dans
 * `useState`) et à passer à `ShapeEditorProvider`, ou laisser le fournisseur le créer.
 *
 * @param document - Document initial.
 * @param options - Historique, locale, état initial et rappel de changement.
 * @returns Le store.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la limite d'historique n'est pas un entier
 * supérieur ou égal à 1.
 * @example
 * ```ts
 * const store = createShapeEditorStore(document, { onDocumentChange: (next) => save(next) });
 * ```
 * @since 0.1.0
 */
export function createShapeEditorStore(
  document: IShapeDocument,
  options: ICreateShapeEditorStoreOptions = {},
): IShapeEditorStore {
  const limit = options.historyLimit;
  const historyOptions = limit === undefined ? {} : { limit };
  const locale = options.locale ?? EDITOR_LOCALE_FR;
  const container = stateContainer(
    {
      editor: createEditorState(document, historyOptions),
      selection: EMPTY_SELECTION,
      tool: options.tool ?? EEditorTool.SELECT,
      viewport: options.viewport ?? DEFAULT_VIEWPORT,
      snapping: { ...DEFAULT_SNAP_SETTINGS, ...options.snapping },
      drawing: { ...DEFAULT_DRAW_SETTINGS, ...options.drawing },
      rulerGuides: options.rulerGuides ?? [],
      helpOpen: false,
      guides: [],
      announcement: "",
      ...(options.symmetry && { symmetry: options.symmetry }),
    },
    options.onDocumentChange,
  );
  return {
    locale,
    createId: idGeneratorOf(options),
    getState: container.get,
    subscribe: (listener) => {
      container.listeners.add(listener);
      return () => container.listeners.delete(listener);
    },
    ...documentActions(container, locale, historyOptions),
    ...interfaceActions(container, locale),
    ...settingActions(container),
  };
}
