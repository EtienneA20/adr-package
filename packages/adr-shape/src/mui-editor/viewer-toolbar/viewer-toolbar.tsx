import { Stack, type SxProps, type Theme, ToggleButton, ToggleButtonGroup } from "@mui/material";
import type { ReactElement, ReactNode } from "react";

import { FitIcon, FullscreenIcon } from "../../mui-icons";
import { mergeSx, TOGGLE_CONTRAST, TOUCH_TARGETS } from "../../mui-shared";
import { useShapeUiLocale } from "../../mui-theme";
import { EViewPreset } from "../../view-options";
import { ViewerBarButton } from "../viewer-bar-button";
import { type IViewerDisplayProps, ViewerDisplayMenu } from "../viewer-display-menu";

/** Vues proposées par les boutons de la barre : les autres se choisissent au cube de vue. */
const TOOLBAR_VIEWS = [
  EViewPreset.FRONT,
  EViewPreset.TOP,
  EViewPreset.SIDE,
  EViewPreset.THREE_QUARTER,
] as const;

/**
 * Props de {@link ViewerToolbar}. Un bouton n'est affiché que si son action est donnée.
 *
 * @example
 * ```tsx
 * const props: IViewerToolbarProps = { view, onViewChange: setView };
 * ```
 * @since 0.2.0
 */
export interface IViewerToolbarProps extends IViewerDisplayProps {
  /** Vue prédéfinie montrée, `undefined` quand la caméra a été tournée (`onViewChange`). */
  readonly view?: EViewPreset | undefined;
  /** Choix d'une vue prédéfinie. */
  readonly onViewChange?: (view: EViewPreset) => void;
  /** Recadre la pièce (`ref.recenter()`). */
  readonly onRecenter?: () => void;
  /** Bascule le plein écran (`ref.toggleFullscreen()`). */
  readonly onFullscreen?: () => void;
  /** Icônes au-dessus des textes, boutons de même largeur : barre d'un petit écran. */
  readonly stacked?: boolean;
  /** Actions ajoutées au début. */
  readonly startActions?: ReactNode;
  /** Actions ajoutées à la fin. */
  readonly children?: ReactNode;
  /** Styles MUI ajoutés à la barre. */
  readonly sx?: SxProps<Theme> | undefined;
}

/**
 * Choix d'une vue prédéfinie.
 *
 * @param props - Vue et changement.
 * @returns Les bascules.
 */
function ViewButtons({
  view,
  onViewChange,
}: {
  readonly view: EViewPreset | undefined;
  readonly onViewChange: (view: EViewPreset) => void;
}): ReactElement {
  const { views } = useShapeUiLocale().viewer;
  return (
    <ToggleButtonGroup
      exclusive
      size="small"
      value={view ?? null}
      sx={{ mr: 0.5, ...TOGGLE_CONTRAST }}
      onChange={(_event, next: EViewPreset | null) => {
        // Un clic sur la vue déjà choisie y revient : la caméra a pu bouger depuis.
        const chosen = next ?? view;
        if (chosen) onViewChange(chosen);
      }}
    >
      {TOOLBAR_VIEWS.map((preset) => (
        <ToggleButton key={preset} value={preset} sx={{ textTransform: "none", px: 1.5 }}>
          {views[preset]}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}

/**
 * Barre de commandes d'une visionneuse 3D (`role="toolbar"`) : vues prédéfinies, « Recadrer »,
 * « Affichage » (projection, contours, ombre, image) et « Plein écran », tous avec leur texte.
 * Elle ne dépend pas de three : ses actions se relient aux props et à la `ref` de `ShapeViewer`
 * (`/react-three`). `ViewerControls` la relie toute seule, avec le cube de vue.
 *
 * @param props - Voir {@link IViewerToolbarProps}.
 * @returns La barre.
 * @example
 * ```tsx
 * const viewer = useRef<IShapeViewerHandle>(null);
 * const [view, setView] = useState<EViewPreset | undefined>(EViewPreset.THREE_QUARTER);
 * <ViewerToolbar
 *   view={view}
 *   onViewChange={(next) => viewer.current?.setView(next)}
 *   onRecenter={() => viewer.current?.recenter()}
 * />
 * <ShapeViewer ref={viewer} document={document} onViewChange={setView} />;
 * ```
 * @since 0.2.0
 */
export function ViewerToolbar(props: IViewerToolbarProps): ReactElement {
  const { view, onViewChange, onRecenter, onFullscreen, stacked = false, ...rest } = props;
  const { startActions, children, sx, ...display } = rest;
  const locale = useShapeUiLocale().viewer;
  return (
    <Stack
      role="toolbar"
      aria-label={locale.label}
      direction="row"
      sx={mergeSx(
        { alignItems: "center", flexWrap: stacked ? "nowrap" : "wrap", gap: 0.5 },
        TOUCH_TARGETS,
        sx,
      )}
    >
      {startActions}
      {onViewChange && <ViewButtons view={view} onViewChange={onViewChange} />}
      {onRecenter && (
        <ViewerBarButton
          label={locale.recenter}
          icon={<FitIcon fontSize="small" />}
          stacked={stacked}
          onClick={onRecenter}
        />
      )}
      <ViewerDisplayMenu {...display} stacked={stacked} />
      {onFullscreen && (
        <ViewerBarButton
          label={locale.fullscreen}
          icon={<FullscreenIcon fontSize="small" />}
          stacked={stacked}
          onClick={onFullscreen}
        />
      )}
      {children}
    </Stack>
  );
}
