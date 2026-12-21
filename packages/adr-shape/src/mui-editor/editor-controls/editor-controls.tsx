import { TooltipIconButton } from "@etiennea20/adr-react/mui";
import { Box, Stack } from "@mui/material";
import type { ReactElement } from "react";

import {
  FitIcon,
  MagnetIcon,
  RedoIcon,
  SymmetryIcon,
  UndoIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "../../mui-icons";
import { NumberField } from "../../mui-shared";
import { useShapeUiLocale } from "../../mui-theme";
import {
  EEditorTool,
  useHistory,
  useShapeEditor,
  useShapeEditorStore,
  useSnapping,
  useSymmetry,
  useTool,
  useViewport,
} from "../../react";
import type { ISymmetryAxis } from "../../symmetry";
import { vec2 } from "../../vector";
import { RailButton } from "../tool-buttons";

/** Facteur d'un clic sur zoom avant / arrière (celui du clavier). */
const ZOOM_FACTOR = 1.25;

/**
 * Lecture de la taille du canevas, en pixels.
 *
 * @internal
 */
export type TGetViewSize = () => { readonly width: number; readonly height: number };

/**
 * Boutons de vue : zoom arrière / avant centré sur le canevas, ajustement au document.
 *
 * @param props - Lecture de la taille du canevas.
 * @returns Les boutons.
 * @internal
 */
export function ZoomButtons({ getViewSize }: { readonly getViewSize: TGetViewSize }): ReactElement {
  const locale = useShapeUiLocale().toolbar;
  const { zoomAt, fitToDocument } = useViewport();
  const zoom = (factor: number) => () => {
    const { width, height } = getViewSize();
    zoomAt(vec2(width / 2, height / 2), factor);
  };
  return (
    <Stack direction="row">
      <TooltipIconButton
        label={locale.zoomOut}
        icon={<ZoomOutIcon fontSize="small" />}
        onClick={zoom(1 / ZOOM_FACTOR)}
      />
      <TooltipIconButton
        label={locale.zoomIn}
        icon={<ZoomInIcon fontSize="small" />}
        onClick={zoom(ZOOM_FACTOR)}
      />
      <TooltipIconButton
        label={locale.fit}
        icon={<FitIcon fontSize="small" />}
        onClick={() => {
          const size = getViewSize();
          // Canevas pas encore mesuré (masqué, ou rendu hors du DOM) : rien à ajuster.
          if (size.width > 0 && size.height > 0) fitToDocument(size);
        }}
      />
    </Stack>
  );
}

/**
 * Bascule de l'aimantation.
 *
 * @returns Le bouton.
 * @internal
 */
export function SnappingButton(): ReactElement {
  const locale = useShapeUiLocale().toolbar;
  const { settings, setSettings } = useSnapping();
  return (
    <TooltipIconButton
      label={locale.snapping}
      icon={<MagnetIcon fontSize="small" />}
      pressed={settings.enabled}
      onClick={() => {
        setSettings({ enabled: !settings.enabled });
      }}
    />
  );
}

/**
 * Bascule de l'édition symétrique.
 *
 * @param props - Axe et disposition.
 * @returns Le bouton.
 * @internal
 */
export function SymmetryButton({
  axis,
  stacked,
}: {
  readonly axis: ISymmetryAxis;
  readonly stacked: boolean;
}): ReactElement {
  const locale = useShapeUiLocale().toolbar;
  const { symmetry, setSymmetry } = useSymmetry();
  return (
    <RailButton
      label={locale.symmetryShort}
      name={locale.symmetry}
      icon={<SymmetryIcon fontSize="small" />}
      pressed={symmetry !== undefined}
      stacked={stacked}
      onClick={() => {
        setSymmetry(symmetry ? undefined : axis);
      }}
    />
  );
}

/**
 * Nombre de côtés du prochain polygone, montré avec l'outil Polygone.
 *
 * @returns Le champ, ou rien avec un autre outil.
 * @internal
 */
export function PolygonField(): ReactElement | null {
  const locale = useShapeUiLocale().toolbar;
  const { tool } = useTool();
  const store = useShapeEditorStore();
  const sides = useShapeEditor((state) => state.drawing.polygonSides);
  if (tool !== EEditorTool.POLYGON) return null;
  return (
    <Box sx={{ width: 88 }}>
      <NumberField
        label={locale.polygonSides}
        value={sides}
        decimals={0}
        min={3}
        max={60}
        onCommit={(polygonSides) => {
          store.setDrawing({ polygonSides });
        }}
      />
    </Box>
  );
}

/**
 * Boutons annuler et rétablir, toujours côte à côte.
 *
 * @returns Les boutons.
 * @internal
 */
export function HistoryButtons(): ReactElement {
  const locale = useShapeUiLocale().toolbar;
  const history = useHistory();
  const label = (base: string, action: string | undefined): string =>
    action ? `${base} : ${action}` : base;
  return (
    <Stack direction="row">
      <TooltipIconButton
        label={label(locale.undo, history.undoLabel)}
        icon={<UndoIcon fontSize="small" />}
        disabled={!history.canUndo}
        onClick={history.undo}
      />
      <TooltipIconButton
        label={label(locale.redo, history.redoLabel)}
        icon={<RedoIcon fontSize="small" />}
        disabled={!history.canRedo}
        onClick={history.redo}
      />
    </Stack>
  );
}
