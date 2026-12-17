import { TooltipIconButton } from "@etiennea20/adr-react/mui";
import { Divider, Stack, ToggleButton, ToggleButtonGroup, Tooltip } from "@mui/material";
import type { ReactElement, ReactNode } from "react";

import {
  AddAnchorIcon,
  CalibrateToolIcon,
  ConvertAnchorIcon,
  DeleteAnchorIcon,
  DimensionToolIcon,
  FitIcon,
  MagnetIcon,
  PanToolIcon,
  RedoIcon,
  SelectToolIcon,
  SymmetryIcon,
  UndoIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "../../mui-icons";
import { useShapeUiLocale } from "../../mui-theme";
import {
  DEFAULT_SHORTCUTS,
  EEditorTool,
  EShortcutAction,
  useHistory,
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

/** Icône de chaque outil. */
const TOOL_ICONS: Readonly<Record<EEditorTool, ReactElement>> = {
  [EEditorTool.SELECT]: <SelectToolIcon fontSize="small" />,
  [EEditorTool.ADD_ANCHOR]: <AddAnchorIcon fontSize="small" />,
  [EEditorTool.DELETE_ANCHOR]: <DeleteAnchorIcon fontSize="small" />,
  [EEditorTool.CONVERT_ANCHOR]: <ConvertAnchorIcon fontSize="small" />,
  [EEditorTool.PAN]: <PanToolIcon fontSize="small" />,
  [EEditorTool.DIMENSION]: <DimensionToolIcon fontSize="small" />,
  [EEditorTool.CALIBRATE]: <CalibrateToolIcon fontSize="small" />,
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
    <>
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
    </>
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
 * Barre d'outils de l'éditeur (`role="toolbar"`) : choix de l'outil (bascules exclusives,
 * nommées et avec infobulle), annuler / rétablir (le libellé dit quelle action), zoom et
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
  const { tools = Object.values(EEditorTool), getViewSize, symmetryAxis, children } = props;
  const locale = useShapeUiLocale();
  const history = useHistory();
  const snapping = useSnapping();
  const { symmetry, setSymmetry } = useSymmetry();
  const label = (base: string, action: string | undefined): string =>
    action ? `${base} : ${action}` : base;
  return (
    <Stack
      role="toolbar"
      aria-label={locale.toolbar.label}
      direction="row"
      spacing={1}
      sx={{ alignItems: "center", flexWrap: "wrap", rowGap: 1 }}
    >
      <ToolButtons tools={tools} />
      <Divider orientation="vertical" flexItem />
      <TooltipIconButton
        label={label(locale.toolbar.undo, history.undoLabel)}
        icon={<UndoIcon fontSize="small" />}
        disabled={!history.canUndo}
        onClick={history.undo}
      />
      <TooltipIconButton
        label={label(locale.toolbar.redo, history.redoLabel)}
        icon={<RedoIcon fontSize="small" />}
        disabled={!history.canRedo}
        onClick={history.redo}
      />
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
