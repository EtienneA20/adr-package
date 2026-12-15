import type { ISnapGuide } from "../../snap";
import type { ISnapSettings } from "../snap-settings";
import { useShapeEditor } from "../use-shape-editor";
import { useShapeEditorStore } from "../use-shape-editor-store";

/**
 * Résultat de {@link useSnapping}.
 *
 * @example
 * ```tsx
 * const { settings, setSettings }: IUseSnappingResult = useSnapping();
 * ```
 * @since 0.1.0
 */
export interface IUseSnappingResult {
  /** Réglages d'aimantation. */
  readonly settings: ISnapSettings;
  /** Modifie les réglages (fusion avec les réglages courants). */
  readonly setSettings: (settings: Partial<ISnapSettings>) => void;
  /** Aides d'aimantation du geste en cours. */
  readonly guides: readonly ISnapGuide[];
}

/**
 * Aimantation de l'éditeur : réglages (bouton « Aimanter », types de cibles) et aides du geste
 * en cours.
 *
 * @returns Les réglages, leur modification et les aides.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.
 * @example
 * ```tsx
 * const { settings, setSettings } = useSnapping();
 * <input type="checkbox" checked={settings.enabled} onChange={(e) => setSettings({ enabled: e.target.checked })} />;
 * ```
 * @since 0.1.0
 */
export function useSnapping(): IUseSnappingResult {
  const store = useShapeEditorStore();
  const settings = useShapeEditor((state) => state.snapping);
  const guides = useShapeEditor((state) => state.guides);
  return { settings, setSettings: store.setSnapping, guides };
}
