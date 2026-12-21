import { TooltipIconButton } from "@etiennea20/adr-react/mui";
import { Box, Divider, type SxProps, type Theme } from "@mui/material";
import { type ReactElement, useRef } from "react";

import { PanToolIcon } from "../../mui-icons";
import { FLOATING_SURFACE, mergeSx } from "../../mui-shared";
import { useMuiCanvasTheme, useShapeUiLocale } from "../../mui-theme";
import { EEditorTool, useShapeEditorStore, useTool } from "../../react";
import { type ICanvasTheme, type IShapeCanvasProps, ShapeCanvas } from "../../react-konva";
import { PolygonField, SnappingButton, type TGetViewSize, ZoomButtons } from "../editor-controls";

/** Cadre d'un élément posé sur le canevas. */
const FLOATING = {
  position: "absolute",
  display: "flex",
  alignItems: "center",
  p: 0.5,
  borderRadius: 1.25,
  ...FLOATING_SURFACE,
} as const;

/**
 * Bascule de l'outil Main : un second clic revient à la sélection.
 *
 * @returns Le bouton.
 */
function HandButton(): ReactElement {
  const names = useShapeUiLocale().editor.tools;
  const { tool, setTool } = useTool();
  const active = tool === EEditorTool.PAN;
  return (
    <TooltipIconButton
      label={names[EEditorTool.PAN]}
      icon={<PanToolIcon fontSize="small" />}
      pressed={active}
      onClick={() => {
        setTool(active ? EEditorTool.SELECT : EEditorTool.PAN);
      }}
    />
  );
}

/**
 * Canevas de `ShapeEditor` et ses commandes posées dessus : déplacer et zoomer en bas, nombre
 * de côtés près des outils quand le polygone est choisi.
 *
 * @param props - Thème, outil Main proposé ou non, sélection, styles et props du canevas.
 * @returns Le canevas.
 * @internal
 */
export function EditorStage(props: {
  readonly canvasTheme: ICanvasTheme | undefined;
  readonly canvasProps: Omit<IShapeCanvasProps, "theme" | "width" | "height"> | undefined;
  readonly hand: boolean;
  readonly onSelect: () => void;
  readonly sx: SxProps<Theme> | undefined;
}): ReactElement {
  const derived = useMuiCanvasTheme();
  const store = useShapeEditorStore();
  const canvas = useRef<HTMLDivElement>(null);
  const getViewSize: TGetViewSize = () => ({
    width: canvas.current?.clientWidth ?? 0,
    height: canvas.current?.clientHeight ?? 0,
  });
  const showSelection = (): void => {
    const { tool, selection, calibration } = store.getState();
    // Une calibration se termine dans l'onglet « Document » : ne pas en sortir.
    if (tool === EEditorTool.SELECT && selection.length > 0 && !calibration) props.onSelect();
  };
  return (
    <Box
      sx={mergeSx(
        { position: "relative", flex: "1 1 0", minWidth: 0, minHeight: 0, overflow: "hidden" },
        props.sx,
      )}
    >
      <Box ref={canvas} onClick={showSelection} sx={{ height: "100%" }}>
        <ShapeCanvas {...props.canvasProps} theme={props.canvasTheme ?? derived} />
      </Box>
      <Box sx={{ ...FLOATING, top: 32, left: 32, "&:empty": { display: "none" }, p: 1 }}>
        <PolygonField />
      </Box>
      <Box sx={{ ...FLOATING, bottom: 12, right: 12 }}>
        {props.hand && <HandButton />}
        <ZoomButtons getViewSize={getViewSize} />
        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
        <SnappingButton />
      </Box>
    </Box>
  );
}
