import { ListItemIcon, ListItemText, Menu, MenuItem, ToggleButton, Tooltip } from "@mui/material";
import { type ReactElement, type ReactNode, useId, useState } from "react";

import {
  AddAnchorIcon,
  CalibrateToolIcon,
  CircleToolIcon,
  ConvertAnchorIcon,
  DeleteAnchorIcon,
  DimensionToolIcon,
  MeasureToolIcon,
  PanToolIcon,
  PenToolIcon,
  PointsIcon,
  PolygonToolIcon,
  RectangleToolIcon,
  SelectToolIcon,
  ShapesIcon,
} from "../../mui-icons";
import { FLOATING_SURFACE } from "../../mui-shared";
import { type IShapeUiLocale, useShapeUiLocale } from "../../mui-theme";
import { DEFAULT_SHORTCUTS, EEditorTool, EShortcutAction, useTool } from "../../react";

/** Action clavier qui choisit chaque outil (touche affichée avec son nom). */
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

/** Outils réunis sous un même bouton, du plus courant au plus rare. */
const TOOL_GROUPS: readonly {
  readonly id: keyof IShapeUiLocale["toolbar"]["groups"];
  readonly icon: ReactElement;
  readonly tools: readonly EEditorTool[];
}[] = [
  {
    id: "shapes",
    icon: <ShapesIcon fontSize="small" />,
    tools: [EEditorTool.RECTANGLE, EEditorTool.CIRCLE, EEditorTool.POLYGON, EEditorTool.PEN],
  },
  {
    id: "points",
    icon: <PointsIcon fontSize="small" />,
    tools: [EEditorTool.ADD_ANCHOR, EEditorTool.DELETE_ANCHOR, EEditorTool.CONVERT_ANCHOR],
  },
  {
    id: "measures",
    icon: <DimensionToolIcon fontSize="small" />,
    tools: [EEditorTool.DIMENSION, EEditorTool.MEASURE, EEditorTool.CALIBRATE],
  },
];

/**
 * Touche d'un outil au format d'`aria-keyshortcuts` (« V »), d'après `DEFAULT_SHORTCUTS`.
 *
 * @param tool - Outil.
 * @returns La touche, ou `undefined` si l'outil n'en a pas.
 */
function toolKey(tool: EEditorTool): string | undefined {
  return DEFAULT_SHORTCUTS[TOOL_ACTIONS[tool]][0]?.toUpperCase();
}

/** Styles communs des boutons d'outil. */
const RAIL_BUTTON = {
  border: 0,
  flex: "none",
  color: "text.primary",
  lineHeight: 1.2,
  textTransform: "none",
  whiteSpace: "nowrap",
} as const;

/** Icône au-dessus du texte. */
const STACKED = {
  flexDirection: "column",
  gap: 0.5,
  minWidth: 68,
  minHeight: 56,
  px: 0.5,
  fontSize: "0.75rem",
} as const;

/** Icône à gauche du texte. */
const INLINE = { gap: 0.75, minHeight: 40, px: 1.25, fontSize: "0.8125rem" } as const;

/**
 * Props de {@link RailButton}.
 *
 * @internal
 */
export interface IRailButtonProps {
  /** Texte visible. */
  readonly label: string;
  /** Nom accessible, s'il en dit plus que le texte (il le contient). */
  readonly name?: string | undefined;
  /** Icône. */
  readonly icon: ReactNode;
  /** État enfoncé. */
  readonly pressed: boolean;
  /** Icône au-dessus du texte (colonne d'outils). */
  readonly stacked: boolean;
  /** Touche qui fait la même chose. */
  readonly shortcut?: string | undefined;
  /** Menu ouvert par le bouton : son id, `undefined` s'il est fermé. */
  readonly menu?: { readonly id: string | undefined };
  /** Action, avec le bouton (ancre du menu). */
  readonly onClick: (button: HTMLElement) => void;
}

/**
 * Bouton d'outil : une icône et son texte, enfoncé quand l'outil est actif.
 *
 * @param props - Voir {@link IRailButtonProps}.
 * @returns Le bouton.
 * @internal
 */
export function RailButton(props: IRailButtonProps): ReactElement {
  const { label, name, pressed, stacked, shortcut, menu } = props;
  const button = (
    <ToggleButton
      value={label}
      selected={pressed}
      size="small"
      aria-label={name}
      aria-keyshortcuts={shortcut}
      aria-haspopup={menu && "menu"}
      aria-expanded={menu?.id !== undefined}
      aria-controls={menu?.id}
      onClick={(event) => {
        props.onClick(event.currentTarget);
      }}
      sx={{ ...RAIL_BUTTON, ...(stacked ? STACKED : INLINE) }}
    >
      {props.icon}
      {label}
    </ToggleButton>
  );
  if (shortcut === undefined) return button;
  return (
    <Tooltip title={`${label} (${shortcut})`} placement={stacked ? "right" : "bottom"}>
      {button}
    </Tooltip>
  );
}

/** Outils proposés et disposition des boutons. */
interface IToolsProps {
  readonly tools: readonly EEditorTool[];
  readonly stacked: boolean;
}

/**
 * Bouton d'un seul outil.
 *
 * @param props - Outil et disposition.
 * @returns Le bouton.
 */
function ToolButton(props: {
  readonly option: EEditorTool;
  readonly stacked: boolean;
}): ReactElement {
  const { option, stacked } = props;
  const locale = useShapeUiLocale().editor;
  const { tool, setTool } = useTool();
  return (
    <RailButton
      label={locale.tools[option]}
      icon={TOOL_ICONS[option]}
      pressed={tool === option}
      stacked={stacked}
      shortcut={toolKey(option)}
      onClick={() => {
        setTool(option);
      }}
    />
  );
}

/**
 * Bouton d'un groupe d'outils et son menu ; le bouton prend l'icône de l'outil actif, et son
 * nom accessible le précise.
 *
 * @param props - Nom, icône et outils du groupe, disposition.
 * @returns Le bouton et le menu.
 */
function ToolGroup(
  props: IToolsProps & { readonly label: string; readonly icon: ReactElement },
): ReactElement {
  const { label, tools, stacked } = props;
  const names = useShapeUiLocale().editor.tools;
  const { tool, setTool } = useTool();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const menuId = useId();
  const active = tools.find((option) => option === tool);
  const close = (): void => {
    setAnchor(null);
  };
  return (
    <>
      <RailButton
        label={label}
        name={active && `${label} : ${names[active]}`}
        icon={active ? TOOL_ICONS[active] : props.icon}
        pressed={active !== undefined}
        stacked={stacked}
        menu={{ id: anchor ? menuId : undefined }}
        onClick={setAnchor}
      />
      <Menu
        id={menuId}
        anchorEl={anchor}
        open={anchor !== null}
        onClose={close}
        slotProps={{ list: { "aria-label": label }, paper: { sx: FLOATING_SURFACE } }}
      >
        {tools.map((option) => (
          <MenuItem
            key={option}
            role="menuitemradio"
            aria-checked={option === active}
            aria-keyshortcuts={toolKey(option)}
            selected={option === active}
            sx={{ minHeight: 44 }}
            onClick={() => {
              setTool(option);
              close();
            }}
          >
            <ListItemIcon>{TOOL_ICONS[option]}</ListItemIcon>
            <ListItemText>{names[option]}</ListItemText>
            <ListItemText
              aria-hidden
              sx={{ flex: "none", pl: 3, textAlign: "end", color: "text.secondary" }}
            >
              {toolKey(option)}
            </ListItemText>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}

/**
 * Outils de l'éditeur : « Sélection » et « Main » en accès direct, les autres réunis dans trois
 * menus (Formes, Points, Mesures). Un groupe réduit à un seul outil devient un bouton direct.
 *
 * @param props - Outils proposés et disposition.
 * @returns Les boutons.
 * @internal
 */
export function ToolButtons({ tools, stacked }: IToolsProps): ReactElement {
  const { groups } = useShapeUiLocale().toolbar;
  const direct = [EEditorTool.SELECT, EEditorTool.PAN].filter((option) => tools.includes(option));
  return (
    <>
      {direct.map((option) => (
        <ToolButton key={option} option={option} stacked={stacked} />
      ))}
      {TOOL_GROUPS.map((group) => {
        const offered = group.tools.filter((option) => tools.includes(option));
        const [only] = offered;
        if (only === undefined) return null;
        if (offered.length === 1)
          return <ToolButton key={group.id} option={only} stacked={stacked} />;
        return (
          <ToolGroup
            key={group.id}
            label={groups[group.id]}
            icon={group.icon}
            tools={offered}
            stacked={stacked}
          />
        );
      })}
    </>
  );
}
