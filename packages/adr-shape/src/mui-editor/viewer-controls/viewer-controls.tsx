import { Box, Button, type SxProps, type Theme, Typography, useMediaQuery } from "@mui/material";
import { type ReactElement, type ReactNode, useRef, useState, useSyncExternalStore } from "react";

import { useFullscreen } from "../../canvas-activation";
import { ViewsIcon } from "../../mui-icons";
import { FLOATING_SURFACE, mergeSx } from "../../mui-shared";
import { useShapeUiLocale } from "../../mui-theme";
import { EViewPreset } from "../../view-options";
import type { IViewerControlsState } from "../use-viewer-controls";
import { ViewCube } from "../view-cube";
import { ViewThumbnails } from "../view-thumbnails";
import { ViewerBarButton } from "../viewer-bar-button";
import { type IViewerToolbarProps, ViewerToolbar } from "../viewer-toolbar";

/** Écrans où les faces du cube seraient trop petites pour le doigt. */
const COMPACT_SCREEN = "(pointer: coarse), (max-width: 599.95px)";

/** Hauteur réservée à la barre flottante, marges comprises (pixels). */
const BAR_HEIGHT = 78;

/**
 * Props de {@link ViewerControls}.
 *
 * @example
 * ```tsx
 * const props: IViewerControlsProps = { controls, title: "Plaque percée", children: viewer };
 * ```
 * @since 0.3.0
 */
export interface IViewerControlsProps {
  /** Commandes (`useViewerControls`). */
  readonly controls: IViewerControlsState;
  /** Visionneuse (`ShapeViewer` et ses `viewerProps`). */
  readonly children: ReactNode;
  /** Titre affiché sur la vue. */
  readonly title?: ReactNode;
  /** Précision sous le titre (dimensions de la pièce). */
  readonly description?: ReactNode;
  /** Hauteur du cadre, commandes comprises (pixels ou valeur CSS, défaut 480). */
  readonly height?: number | string;
  /**
   * Choix de la vue : cube posé sur la vue, vignettes sous la vue, ou selon l'écran (`"auto"`,
   * défaut : vignettes au doigt ou sous 600 pixels de large).
   */
  readonly viewPicker?: "auto" | "cube" | "thumbnails";
  /** Actions ajoutées à la barre. */
  readonly actions?: ReactNode;
  /** Styles MUI ajoutés au cadre. */
  readonly sx?: SxProps<Theme>;
}

/**
 * Cube de vue qui suit la caméra, et retour à la vue de trois quarts.
 *
 * @param props - Commandes.
 * @returns Le cube.
 */
function LiveCube({ controls }: Pick<IViewerControlsProps, "controls">): ReactElement {
  const { orientation, view, setView } = controls;
  const current = useSyncExternalStore(orientation.subscribe, orientation.get, orientation.get);
  const locale = useShapeUiLocale().viewer;
  return (
    <Box sx={{ position: "absolute", top: 4, right: 8, display: "grid", justifyItems: "center" }}>
      <ViewCube orientation={current} view={view} onViewChange={setView} />
      <Button
        size="small"
        color={view === EViewPreset.THREE_QUARTER ? "primary" : "inherit"}
        aria-pressed={view === EViewPreset.THREE_QUARTER}
        onClick={() => {
          setView(EViewPreset.THREE_QUARTER);
        }}
      >
        {locale.views[EViewPreset.THREE_QUARTER]}
      </Button>
    </Box>
  );
}

/**
 * Titre posé sur la vue ; il laisse passer le pointeur.
 *
 * @param props - Titre et précision.
 * @returns Le titre, ou rien.
 */
function Caption({
  title,
  description,
}: Pick<IViewerControlsProps, "title" | "description">): ReactElement | null {
  if (title === undefined && description === undefined) return null;
  return (
    <Box sx={{ position: "absolute", top: 16, left: 20, right: 140, pointerEvents: "none" }}>
      <Typography variant="subtitle1" component="div">
        {title}
      </Typography>
      <Typography variant="body2" component="div" sx={{ color: "text.secondary" }}>
        {description}
      </Typography>
    </Box>
  );
}

/**
 * Barre flottante d'un grand écran, centrée en bas de la vue.
 *
 * @param props - Props de la barre.
 * @returns La barre.
 */
function FloatingBar(props: IViewerToolbarProps): ReactElement {
  return (
    <Box
      sx={{
        position: "absolute",
        insetInline: 8,
        bottom: 16,
        // Centrée par `flex` : une translation déplacerait le menu, placé en `fixed`.
        display: "flex",
        justifyContent: "center",
        // La bande autour de la barre laisse tourner la pièce.
        pointerEvents: "none",
      }}
    >
      <ViewerToolbar
        {...props}
        sx={{
          p: 0.5,
          justifyContent: "center",
          pointerEvents: "auto",
          borderRadius: 1.25,
          ...FLOATING_SURFACE,
        }}
      />
    </Box>
  );
}

/**
 * Barre d'un petit écran, sous la vue, avec le choix d'une vue par vignettes.
 *
 * @param props - Commandes et props de la barre.
 * @returns La barre et les vignettes ouvertes.
 */
function CompactBar({
  controls,
  ...bar
}: IViewerToolbarProps & Pick<IViewerControlsProps, "controls">): ReactElement {
  const locale = useShapeUiLocale().viewer;
  const [choosing, setChoosing] = useState(false);
  return (
    <Box sx={{ bgcolor: "background.paper" }}>
      {choosing && <ViewThumbnails controls={controls} />}
      <ViewerToolbar
        {...bar}
        stacked
        sx={{ p: 0.75, borderTop: choosing ? 0 : 1, borderColor: "divider" }}
        startActions={
          <ViewerBarButton
            stacked
            label={locale.viewButton}
            icon={<ViewsIcon fontSize="small" />}
            aria-expanded={choosing}
            onClick={() => {
              setChoosing(!choosing);
            }}
          />
        }
      />
    </Box>
  );
}

/**
 * Indication du geste, tant que la pièce n'a pas été tournée.
 *
 * @param props - Distance au bas de la vue.
 * @returns L'indication.
 */
function Hint({ bottom }: { readonly bottom: number }): ReactElement {
  return (
    <Typography
      variant="body2"
      sx={{
        position: "absolute",
        insetInline: 0,
        bottom,
        textAlign: "center",
        color: "text.secondary",
        pointerEvents: "none",
      }}
    >
      {useShapeUiLocale().viewer.hint}
    </Typography>
  );
}

/**
 * Interface complète d'un aperçu 3D, faite pour être comprise sans apprentissage : la pièce
 * occupe la place, un cube de vue montre d'où on la regarde (des vignettes de la pièce le
 * remplacent sur un petit écran ou au doigt), et une barre de trois boutons nommés (Recadrer,
 * Affichage, Plein écran) regroupe le reste. Une indication rappelle le geste jusqu'à la
 * première rotation. Le plein écran garde les commandes.
 *
 * @param props - Voir {@link IViewerControlsProps}.
 * @returns La visionneuse et ses commandes.
 * @example
 * ```tsx
 * const { controls, viewerProps } = useViewerControls();
 * <ViewerControls controls={controls} title="Plaque percée" description="120 × 80 × 10 mm">
 *   <ShapeViewer document={document} {...viewerProps} />
 * </ViewerControls>;
 * ```
 * @since 0.3.0
 */
export function ViewerControls(props: IViewerControlsProps): ReactElement {
  const { controls, height = 480, viewPicker = "auto" } = props;
  const container = useRef<HTMLDivElement>(null);
  const { toggle } = useFullscreen(container, controls.setFullscreen);
  const smallScreen = useMediaQuery(COMPACT_SCREEN);
  const compact = viewPicker === "auto" ? smallScreen : viewPicker === "thumbnails";
  const bar: IViewerToolbarProps = {
    onRecenter: controls.recenter,
    projection: controls.projection,
    onProjectionChange: controls.setProjection,
    edges: controls.edges,
    onEdgesChange: controls.setEdges,
    shadows: controls.shadows,
    onShadowsChange: controls.setShadows,
    onCapture: controls.save,
    onFullscreen: () => void toggle(),
    children: props.actions,
  };
  return (
    <Box
      ref={container}
      sx={mergeSx(
        {
          position: "relative",
          height,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          color: "text.primary",
          "&:fullscreen": { height: "100%", bgcolor: "background.default" },
        },
        props.sx,
      )}
    >
      <Box sx={{ position: "relative", flex: 1, minHeight: 0 }}>
        {/* La pièce se cadre au-dessus de la barre flottante, jamais dessous. */}
        <Box sx={{ position: "absolute", inset: 0, bottom: compact ? 0 : BAR_HEIGHT }}>
          {props.children}
        </Box>
        <Caption title={props.title} description={props.description} />
        {!controls.moved && <Hint bottom={compact ? 12 : BAR_HEIGHT} />}
        {!compact && <LiveCube controls={controls} />}
        {!compact && <FloatingBar {...bar} />}
      </Box>
      {compact && <CompactBar controls={controls} {...bar} />}
    </Box>
  );
}
