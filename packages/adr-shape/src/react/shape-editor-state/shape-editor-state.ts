import type { IEditorState } from "../../history";
import type { IShapeClipboard, Selection } from "../../selection";
import type { ISnapGuide } from "../../snap";
import type { ISymmetryAxis } from "../../symmetry";
import type { IDrawSettings } from "../draw-settings";
import type { ICalibrationRequest, IEditorPreview } from "../editor-preview";
import type { EEditorTool } from "../editor-tool";
import type { IRulerGuide } from "../ruler-guide";
import type { ISnapSettings } from "../snap-settings";
import type { IViewport } from "../viewport";

/**
 * État complet de l'éditeur, lu par les hooks (`useShapeEditor`) et le canevas. Immuable :
 * chaque changement produit un nouvel objet, les parties inchangées sont partagées.
 *
 * @example
 * ```ts
 * const zoom = useShapeEditor((state) => state.viewport.zoom);
 * ```
 * @since 0.1.0
 */
export interface IShapeEditorState {
  /** Document et historique (voir `execute`, `undo`, `redo`). */
  readonly editor: IEditorState;
  /** Sélection courante. */
  readonly selection: Selection;
  /** Outil actif. */
  readonly tool: EEditorTool;
  /** Vue (zoom et défilement). */
  readonly viewport: IViewport;
  /** Réglages d'aimantation. */
  readonly snapping: ISnapSettings;
  /** Réglages des outils de dessin. */
  readonly drawing: IDrawSettings;
  /** Repères tirés des règles (état de la session, hors du document). */
  readonly rulerGuides: readonly IRulerGuide[];
  /** Pièces copiées, prêtes à coller. */
  readonly clipboard?: IShapeClipboard;
  /** Vrai quand l'aide des raccourcis est demandée (touche « ? »). */
  readonly helpOpen: boolean;
  /** Aides d'aimantation du geste en cours. */
  readonly guides: readonly ISnapGuide[];
  /** Aperçu du geste en cours (rectangle de sélection, cote, forme dessinée, mesure…). */
  readonly preview?: IEditorPreview;
  /** Calibration en attente de sa distance réelle. */
  readonly calibration?: ICalibrationRequest;
  /** Axe de symétrie actif : chaque modification d'ancre est reportée sur sa partenaire. */
  readonly symmetry?: ISymmetryAxis;
  /** Dernier message pour la région `aria-live`. */
  readonly announcement: string;
}
