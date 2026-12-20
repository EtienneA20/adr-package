import { TooltipIconButton } from "@etiennea20/adr-react/mui";
import { Box, Divider, Stack, ToggleButton, ToggleButtonGroup, Tooltip } from "@mui/material";
import type { ReactElement, ReactNode } from "react";

import {
  AddAnchorIcon,
  CalibrateToolIcon,
  CircleToolIcon,
  ConvertAnchorIcon,
  DeleteAnchorIcon,
  DimensionToolIcon,
  FitIcon,
  MagnetIcon,
  MeasureToolIcon,
  PanToolIcon,
  PenToolIcon,
  PolygonToolIcon,
  RectangleToolIcon,
  RedoIcon,
  SelectToolIcon,
  SymmetryIcon,
  UndoIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "../../mui-icons";
import { NumberField, TOUCH_TARGETS } from "../../mui-shared";
import { useShapeUiLocale } from "../../mui-theme";
import {
  DEFAULT_SHORTCUTS,
  EEditorTool,
  EShortcutAction,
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

/** Action clavier qui choisit chaque outil (touche affichée dans l'infobulle). */
const TOOL_ACTIONS: Readonly<Record<EEditorTool, EShortcutAction>> = {
  [EEditorTool.SELECT]: EShortcutAction.TOOL_SELECT,
  [EEditorTool.ADD_ANCHOR]: EShortcutAction.TOOL_ADD_ANCHOR,
  [EEditorTool.DELETE_ANCHOR]: EShortcutAction.TOOL_DELETE_ANCHOR,
  [EEditorTool.CONVERT_ANCHOR]: EShortcutAction.TOOL_CONVERT_ANCHOR,
  [EEditorTool.PAN]: EShortcutAction.TOOL_PAN,
  [EEditorTool.DIMENSION]: EShortcutAction.TOOL_DIMENSION,
  [EEditorTool.CALIBRATE]: EShortcutAction.TOOL_CALIBRATE,
  [EEditorTool.RECTANGLE]: EShortcutAction.TOOL_RECTANGLE,
  [EEditorTool.CIRCLE]: EShortcutAction.TOOL_CIRCLE,
  [EEditorTool.POLYGON]: EShortcutAction.TOOL_POLYGON,
  [EEditorTool.PEN]: EShortcutAction.TOOL_PEN,
  [EEditorTool.MEASURE]: EShortcutAction.TOOL_MEASURE,
};

/**
 * Touche d'un outil au format d'`aria-keyshortcuts` (« V »), d'après `DEFAULT_SHORTCUTS`.
 *
 * @param tool - Outil.
 * @returns La touche, ou `undefined` si l'outil n'en a pas.
 */
function toolKey(tool: EEditorTool): string | undefined {
  return DEFAULT_SHORTCUTS[TOOL_ACTIONS[tool]][0]?.toUpperCase();
}

/** Facteur d'un clic sur zoom avant / arrière (celui du clavier). */
const ZOOM_FACTOR = 1.25;

/** Outils dans l'ordre de la barre : sélectionner, éditer les ancres, dessiner, mesurer. */
const DEFAULT_TOOLS: readonly EEditorTool[] = [
  EEditorTool.SELECT,
  EEditorTool.PAN,
  EEditorTool.ADD_ANCHOR,
  EEditorTool.DELETE_ANCHOR,
  EEditorTool.CONVERT_ANCHOR,
  EEditorTool.RECTANGLE,
  EEditorTool.CIRCLE,
  EEditorTool.POLYGON,
  EEditorTool.PEN,
  EEditorTool.DIMENSION,
  EEditorTool.MEASURE,
  EEditorTool.CALIBRATE,
];

/** Icône de chaque outil. */
const TOOL_ICONS: Readonly<Record<EEditorTool, ReactElement>> = {
  [EEditorTool.SELECT]: <SelectToolIcon fontSize="small" />,
  [EEditorTool.ADD_ANCHOR]: <AddAnchorIcon fontSize="small" />,
  [EEditorTool.DELETE_ANCHOR]: <DeleteAnchorIcon fontSize="small" />,
  [EEditorTool.CONVERT_ANCHOR]: <ConvertAnchorIcon fontSize="small" />,
  [EEditorTool.PAN]: <PanToolIcon fontSize="small" />,
  [EEditorTool.DIMENSION]: <DimensionToolIcon fontSize="small" />,
  [EEditorTool.CALIBRATE]: <CalibrateToolIcon fontSize="small" />,
  [EEditorTool.RECTANGLE]: <RectangleToolIcon fontSize="small" />,
  [EEditorTool.CIRCLE]: <CircleToolIcon fontSize="small" />,
  [EEditorTool.POLYGON]: <PolygonToolIcon fontSize="small" />,
  [EEditorTool.PEN]: <PenToolIcon fontSize="small" />,
  [EEditorTool.MEASURE]: <MeasureToolIcon fontSize="small" />,
};

/**
 * Props de {@link ShapeToolbar}.
 *
 * @example
 * ```tsx
 * const props: IShapeToolbarProps = { tools: [EEditorTool.SELECT, EEditorTool.PAN] };
 * ```
 * @since 0.1.0
 */
export interface IShapeToolbarProps {
  /** Outils proposés, dans l'ordre (tous par défaut). */
  readonly tools?: readonly EEditorTool[];
  /**
   * Taille du canevas en pixels, lue au clic : sans elle, les boutons de zoom et d'ajustement
   * ne sont pas affichés (le zoom se centre sur le canevas).
   */
  readonly getViewSize?: () => { readonly width: number; readonly height: number };
  /** Axe de l'édition symétrique : s'il est donné, un bouton bascule l'active. */
  readonly symmetryAxis?: ISymmetryAxis;
  /** Actions ajoutées à la fin (menu d'export, bouton de l'application). */
  readonly children?: ReactNode;
}

/**
 * Boutons de vue : zoom avant / arrière centré sur le canevas, ajustement au document.
 *
 * @param props - Lecture de la taille du canevas.
 * @returns Les boutons.
 */
function ViewButtons({
  getViewSize,
}: Required<Pick<IShapeToolbarProps, "getViewSize">>): ReactElement {
  const locale = useShapeUiLocale().toolbar;
  const { zoomAt, fitToDocument } = useViewport();
  const zoom = (factor: number) => () => {
    const { width, height } = getViewSize();
    zoomAt(vec2(width / 2, height / 2), factor);
  };
  return (
    <Stack direction="row">
      <TooltipIconButton
        label={locale.zoomIn}
        icon={<ZoomInIcon fontSize="small" />}
        onClick={zoom(ZOOM_FACTOR)}
      />
      <TooltipIconButton
        label={locale.zoomOut}
        icon={<ZoomOutIcon fontSize="small" />}
        onClick={zoom(1 / ZOOM_FACTOR)}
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
 * Bascules exclusives des outils, chacune nommée et avec son infobulle.
 *
 * @param props - Outils proposés.
 * @returns Le groupe de bascules.
 */
function ToolButtons({ tools }: { readonly tools: readonly EEditorTool[] }): ReactElement {
  const locale = useShapeUiLocale().editor;
  const { tool, setTool } = useTool();
  return (
    <ToggleButtonGroup
      exclusive
      size="small"
      sx={{
        flexWrap: "wrap",
        gap: 0.25,
        "& .MuiToggleButtonGroup-grouped": {
          margin: 0,
          border: 1,
          borderColor: "divider",
          borderRadius: 1,
        },
      }}
      value={tool}
      onChange={(_event, next: EEditorTool | null) => {
        if (next) setTool(next);
      }}
    >
      {tools.map((option) => {
        const key = toolKey(option);
        const name = locale.tools[option];
        return (
          <Tooltip key={option} title={key ? `${name} (${key})` : name}>
            <ToggleButton value={option} aria-label={name} aria-keyshortcuts={key}>
              {TOOL_ICONS[option]}
            </ToggleButton>
          </Tooltip>
        );
      })}
    </ToggleButtonGroup>
  );
}

/**
 * Nombre de côtés du prochain polygone, montré avec l'outil Polygone.
 *
 * @returns Le champ, ou rien avec un autre outil.
 */
function PolygonField(): ReactElement | null {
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
 */
function HistoryButtons(): ReactElement {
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

/**
 * Barre d'outils de l'éditeur (`role="toolbar"`) : choix de l'outil (bascules exclusives,
 * nommées et avec infobulle ; l'outil Polygone montre son nombre de côtés), annuler / rétablir (le libellé dit quelle action), zoom et
 * ajustement de la vue, aimantation, édition symétrique, puis les actions passées en enfants.
 * Chaque outil garde aussi son raccourci clavier sur le canevas. À placer sous un
 * `ShapeEditorProvider` (`ShapeEditor` l'affiche par défaut).
 *
 * @param props - Voir {@link IShapeToolbarProps}.
 * @returns La barre d'outils.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.
 * @example
 * ```tsx
 * <ShapeEditorProvider document={document}>
 *   <ShapeToolbar getViewSize={() => ({ width: 800, height: 500 })}>
 *     <ExportMenu />
 *   </ShapeToolbar>
 *   <ShapeCanvas width={800} height={500} />
 * </ShapeEditorProvider>;
 * ```
 * @since 0.1.0
 */
export function ShapeToolbar(props: IShapeToolbarProps): ReactElement {
  const { tools = DEFAULT_TOOLS, getViewSize, symmetryAxis, children } = props;
  const locale = useShapeUiLocale();
  const snapping = useSnapping();
  const { symmetry, setSymmetry } = useSymmetry();
  return (
    <Stack
      role="toolbar"
      aria-label={locale.toolbar.label}
      direction="row"
      spacing={1}
      sx={{ alignItems: "center", flexWrap: "wrap", rowGap: 1, ...TOUCH_TARGETS }}
    >
      <ToolButtons tools={tools} />
      <PolygonField />
      <Divider orientation="vertical" flexItem />
      <HistoryButtons />
      {getViewSize && <ViewButtons getViewSize={getViewSize} />}
      <TooltipIconButton
        label={locale.toolbar.snapping}
        icon={<MagnetIcon fontSize="small" />}
        pressed={snapping.settings.enabled}
        onClick={() => {
          snapping.setSettings({ enabled: !snapping.settings.enabled });
        }}
      />
      {symmetryAxis && (
        <TooltipIconButton
          label={locale.toolbar.symmetry}
          icon={<SymmetryIcon fontSize="small" />}
          pressed={symmetry !== undefined}
          onClick={() => {
            setSymmetry(symmetry ? undefined : symmetryAxis);
          }}
        />
      )}
      {children}
    </Stack>
  );
}
