import { TooltipIconButton } from "@etiennea20/adr-react/mui";
import { Stack, ToggleButton, ToggleButtonGroup } from "@mui/material";
import type { ReactElement, ReactNode } from "react";

import {
  CameraIcon,
  CubeIcon,
  EdgesIcon,
  FitIcon,
  FullscreenIcon,
  ProjectionIcon,
} from "../../mui-icons";
import { TOUCH_TARGETS } from "../../mui-shared";
import { useShapeUiLocale } from "../../mui-theme";
import { EViewPreset, EViewProjection } from "../../view-options";

/**
 * Props de {@link ViewerToolbar}. Un bouton n'est affiché que si son action est donnée.
 *
 * @example
 * ```tsx
 * const props: IViewerToolbarProps = { view, onViewChange: setView };
 * ```
 * @since 0.2.0
 */
export interface IViewerToolbarProps {
  /** Vue prédéfinie montrée, `undefined` quand la caméra a été tournée (`onViewChange`). */
  readonly view?: EViewPreset;
  /** Choix d'une vue prédéfinie. */
  readonly onViewChange?: (view: EViewPreset) => void;
  /** Recadre la pièce (`ref.recenter()`). */
  readonly onRecenter?: () => void;
  /** Bascule le plein écran (`ref.toggleFullscreen()`). */
  readonly onFullscreen?: () => void;
  /** Projection de la visionneuse. */
  readonly projection?: EViewProjection;
  /** Choix de la projection. */
  readonly onProjectionChange?: (projection: EViewProjection) => void;
  /** Arêtes vives affichées. */
  readonly edges?: boolean;
  /** Affiche ou masque les arêtes. */
  readonly onEdgesChange?: (edges: boolean) => void;
  /** Enregistre une image (`ref.capture()`). */
  readonly onCapture?: () => void;
  /** Actions ajoutées à la fin. */
  readonly children?: ReactNode;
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
      // Gris par défaut de MUI trop pâle sur le fond d'une page (contraste AA).
      sx={{ "& .MuiToggleButton-root:not(.Mui-selected)": { color: "text.secondary" } }}
      onChange={(_event, next: EViewPreset | null) => {
        // Un clic sur la vue déjà choisie y revient : la caméra a pu bouger depuis.
        const chosen = next ?? view;
        if (chosen) onViewChange(chosen);
      }}
    >
      {Object.values(EViewPreset).map((preset) => (
        <ToggleButton key={preset} value={preset} sx={{ textTransform: "none", px: 1.5 }}>
          {views[preset]}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}

/**
 * Barre de commandes d'une visionneuse 3D (`role="toolbar"`) : vues prédéfinies, recadrage,
 * vue sans perspective, arêtes, plein écran et capture. Elle ne dépend pas de three : ses
 * actions se relient aux props et à la `ref` de `ShapeViewer` (`/react-three`).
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
  const locale = useShapeUiLocale().viewer;
  const { onViewChange, onProjectionChange, onEdgesChange } = props;
  const isOrthographic = props.projection === EViewProjection.ORTHOGRAPHIC;
  const actions = [
    { label: locale.recenter, icon: <FitIcon fontSize="small" />, onClick: props.onRecenter },
    {
      label: locale.orthographic,
      icon: isOrthographic ? <ProjectionIcon fontSize="small" /> : <CubeIcon fontSize="small" />,
      pressed: isOrthographic,
      onClick:
        onProjectionChange &&
        (() => {
          onProjectionChange(
            isOrthographic ? EViewProjection.PERSPECTIVE : EViewProjection.ORTHOGRAPHIC,
          );
        }),
    },
    {
      label: locale.edges,
      icon: <EdgesIcon fontSize="small" />,
      pressed: props.edges === true,
      onClick:
        onEdgesChange &&
        (() => {
          onEdgesChange(props.edges !== true);
        }),
    },
    {
      label: locale.fullscreen,
      icon: <FullscreenIcon fontSize="small" />,
      onClick: props.onFullscreen,
    },
    { label: locale.capture, icon: <CameraIcon fontSize="small" />, onClick: props.onCapture },
  ];
  return (
    <Stack
      role="toolbar"
      aria-label={locale.label}
      direction="row"
      sx={{ alignItems: "center", flexWrap: "wrap", gap: 1, ...TOUCH_TARGETS }}
    >
      {onViewChange && <ViewButtons view={props.view} onViewChange={onViewChange} />}
      <Stack direction="row">
        {actions.map((action) =>
          action.onClick ? <TooltipIconButton key={action.label} {...action} /> : null,
        )}
      </Stack>
      {props.children}
    </Stack>
  );
}
