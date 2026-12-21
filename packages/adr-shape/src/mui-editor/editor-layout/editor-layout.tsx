import {
  Box,
  Stack,
  type SxProps,
  type Theme,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { type ReactElement, type ReactNode, useState } from "react";

import type { IMaterialCatalog } from "../../material";
import { mergeSx, TOGGLE_CONTRAST, TOUCH_TARGETS } from "../../mui-shared";
import { EEditorWorkspace, useShapeUiLocale } from "../../mui-theme";
import { EEditorTool } from "../../react";
import type { ICanvasTheme, IShapeCanvasProps } from "../../react-konva";
import type { ISymmetryAxis } from "../../symmetry";
import { HistoryButtons, SymmetryButton } from "../editor-controls";
import { EditorSettings, useSettingsTab } from "../editor-settings";
import { EditorStage } from "../editor-stage";
import { ToolButtons } from "../tool-buttons";

/** Largeur de l'éditeur (et non de l'écran) à partir de laquelle il tient sur une ligne. */
const WIDE = "@container shape-editor (min-width: 820px)";

/** Largeur à partir de laquelle le dessin et la 3D se placent côte à côte. */
const EXTRA_WIDE = "@container shape-editor (min-width: 1180px)";

/**
 * Styles d'une zone de `ShapeEditor`.
 *
 * @example
 * ```tsx
 * const header: IShapeEditorSlotProps = { sx: { px: 3 } };
 * ```
 * @since 0.3.0
 */
export interface IShapeEditorSlotProps {
  /** Styles MUI ajoutés à la zone (ils l'emportent sur les styles par défaut). */
  readonly sx?: SxProps<Theme>;
}

/**
 * Zones de `ShapeEditor` dont les styles se complètent.
 *
 * @example
 * ```tsx
 * <ShapeEditor document={document} slotProps={{ panels: { sx: { width: 380 } } }} />;
 * ```
 * @since 0.3.0
 */
export interface IShapeEditorSlots {
  /** Bandeau : titre, annuler / rétablir, espace de travail, actions. */
  readonly header?: IShapeEditorSlotProps;
  /** Colonne d'outils (ligne sur un éditeur étroit). */
  readonly tools?: IShapeEditorSlotProps;
  /** Zone de dessin. */
  readonly canvas?: IShapeEditorSlotProps;
  /** Aperçu 3D. */
  readonly preview?: IShapeEditorSlotProps;
  /** Colonne des réglages. */
  readonly panels?: IShapeEditorSlotProps;
}

/**
 * Contenu de `ShapeEditor`, sous son store et sa locale.
 *
 * @internal
 */
export interface IEditorLayoutProps {
  /** Titre. */
  readonly title: ReactNode;
  /** Actions du bandeau. */
  readonly actions: ReactNode;
  /** Hauteur de la zone de travail. */
  readonly height: number | string;
  /** Outils proposés. */
  readonly tools: readonly EEditorTool[];
  /** Axe de symétrie. */
  readonly symmetryAxis: ISymmetryAxis | undefined;
  /** Panneaux de l'application, ou `undefined` pour les réglages par défaut. */
  readonly panels: ReactNode;
  /** Catalogue des réglages par défaut. */
  readonly catalog: IMaterialCatalog | undefined;
  /** Aperçu 3D. */
  readonly preview: ReactNode;
  /** Espace de travail de départ. */
  readonly defaultWorkspace: EEditorWorkspace;
  /** Thème du canevas. */
  readonly canvasTheme: ICanvasTheme | undefined;
  /** Props du canevas. */
  readonly canvasProps: Omit<IShapeCanvasProps, "theme" | "width" | "height"> | undefined;
  /** Styles des zones. */
  readonly slots: IShapeEditorSlots;
  /** Styles du cadre. */
  readonly sx: SxProps<Theme> | undefined;
}

/**
 * Choix de l'espace de travail : dessin, 3D, ou les deux.
 *
 * @param props - Espace et changement.
 * @returns Les bascules.
 */
function WorkspaceSwitch(props: {
  readonly value: EEditorWorkspace;
  readonly onChange: (workspace: EEditorWorkspace) => void;
}): ReactElement {
  const locale = useShapeUiLocale().layout;
  return (
    <ToggleButtonGroup
      exclusive
      size="small"
      aria-label={locale.workspace}
      sx={TOGGLE_CONTRAST}
      value={props.value}
      onChange={(_event, next: EEditorWorkspace | null) => {
        if (next) props.onChange(next);
      }}
    >
      {Object.values(EEditorWorkspace).map((workspace) => (
        <ToggleButton
          key={workspace}
          value={workspace}
          sx={{ px: 1.5, textTransform: "none", whiteSpace: "nowrap" }}
        >
          {locale.workspaces[workspace]}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}

/**
 * Bandeau de l'éditeur.
 *
 * @param props - Titre, actions, espace de travail et styles.
 * @returns Le bandeau.
 */
function Header(
  props: Pick<IEditorLayoutProps, "title" | "actions" | "slots"> & {
    readonly children: ReactNode;
  },
): ReactElement {
  return (
    <Stack
      direction="row"
      sx={mergeSx(
        {
          px: 1.5,
          py: 1,
          minHeight: 56,
          alignItems: "center",
          flexWrap: "wrap",
          gap: 1,
          borderBottom: 1,
          borderColor: "divider",
        },
        TOUCH_TARGETS,
        props.slots.header?.sx,
      )}
    >
      {props.title !== undefined && (
        <Typography component="div" variant="subtitle1" sx={{ mr: 1 }}>
          {props.title}
        </Typography>
      )}
      <HistoryButtons />
      <Box sx={{ flex: 1 }} />
      {props.children}
      {props.actions}
    </Stack>
  );
}

/**
 * Colonne d'outils ; une ligne qui défile sur un éditeur étroit.
 *
 * @param props - Outils, symétrie et styles.
 * @returns La barre d'outils.
 */
function ToolRail(
  props: Pick<IEditorLayoutProps, "tools" | "symmetryAxis" | "slots">,
): ReactElement {
  const locale = useShapeUiLocale().toolbar;
  return (
    <Stack
      role="toolbar"
      aria-label={locale.label}
      sx={mergeSx(
        {
          flex: "none",
          flexDirection: "row",
          gap: 0.5,
          p: 0.5,
          overflowX: "auto",
          borderBottom: 1,
          borderColor: "divider",
          [WIDE]: {
            flexDirection: "column",
            overflowX: "visible",
            borderBottom: 0,
            borderRight: 1,
          },
          // Après la requête de conteneur : la couleur vaut pour les deux bordures.
          "&&": { borderColor: "divider" },
        },
        props.slots.tools?.sx,
      )}
    >
      <ToolButtons tools={props.tools.filter((tool) => tool !== EEditorTool.PAN)} stacked />
      {props.symmetryAxis && <SymmetryButton axis={props.symmetryAxis} stacked />}
    </Stack>
  );
}

/**
 * Colonne des réglages, sous la zone de travail quand l'éditeur est étroit.
 *
 * @param props - Hauteur, styles et réglages.
 * @returns La colonne.
 */
function SettingsColumn(
  props: Pick<IEditorLayoutProps, "height" | "slots"> & { readonly children: ReactNode },
): ReactElement {
  return (
    <Box
      component="aside"
      aria-label={useShapeUiLocale().layout.settings}
      sx={mergeSx(
        {
          borderTop: 1,
          borderColor: "divider",
          [WIDE]: {
            flex: "none",
            width: 328,
            maxHeight: props.height,
            overflowY: "auto",
            borderTop: 0,
            borderLeft: 1,
          },
          "&&": { borderColor: "divider" },
        },
        TOUCH_TARGETS,
        props.slots.panels?.sx,
      )}
    >
      {props.children}
    </Box>
  );
}

/**
 * Zone de travail : dessin, aperçu 3D, ou les deux (côte à côte si la place le permet).
 *
 * @param props - Props de l'éditeur, espace choisi et clic sur une sélection.
 * @returns La zone.
 */
function WorkArea(
  props: IEditorLayoutProps & {
    readonly workspace: EEditorWorkspace;
    readonly onSelect: () => void;
  },
): ReactElement {
  const { workspace, slots } = props;
  const split = workspace === EEditorWorkspace.SPLIT;
  return (
    <Stack
      sx={{
        flex: "1 1 auto",
        minWidth: 0,
        height: props.height,
        [EXTRA_WIDE]: { flexDirection: "row" },
      }}
    >
      {workspace !== EEditorWorkspace.PREVIEW && (
        // Nouvel espace, nouvelle taille : le canevas est remonté, donc recadré sur le document.
        <EditorStage
          key={workspace}
          canvasTheme={props.canvasTheme}
          canvasProps={props.canvasProps}
          hand={props.tools.includes(EEditorTool.PAN)}
          onSelect={props.onSelect}
          sx={slots.canvas?.sx}
        />
      )}
      {workspace !== EEditorWorkspace.DRAWING && (
        <Box
          sx={mergeSx(
            {
              flex: "1 1 0",
              minWidth: 0,
              minHeight: 0,
              borderTop: split ? 1 : 0,
              [EXTRA_WIDE]: { borderTop: 0, borderLeft: split ? 1 : 0 },
              "&&": { borderColor: "divider" },
            },
            slots.preview?.sx,
          )}
        >
          {props.preview}
        </Box>
      )}
    </Stack>
  );
}

/**
 * Disposition de `ShapeEditor` : bandeau, outils, zone de travail (dessin et 3D), réglages.
 *
 * @param props - Voir {@link IEditorLayoutProps}.
 * @returns L'éditeur.
 * @internal
 */
export function EditorLayout(props: IEditorLayoutProps): ReactElement {
  const { preview, panels, slots, height } = props;
  const [tab, setTab] = useSettingsTab();
  const [chosen, setChosen] = useState(props.defaultWorkspace);
  const workspace = preview === undefined ? EEditorWorkspace.DRAWING : chosen;
  return (
    <Box
      sx={mergeSx(
        {
          container: "shape-editor / inline-size",
          border: 1,
          borderColor: "divider",
          borderRadius: 1.25,
          overflow: "hidden",
          bgcolor: "background.paper",
        },
        props.sx,
      )}
    >
      <Header title={props.title} actions={props.actions} slots={slots}>
        {preview !== undefined && <WorkspaceSwitch value={workspace} onChange={setChosen} />}
      </Header>
      <Stack sx={{ [WIDE]: { flexDirection: "row" } }}>
        {workspace !== EEditorWorkspace.PREVIEW && (
          <ToolRail tools={props.tools} symmetryAxis={props.symmetryAxis} slots={slots} />
        )}
        <WorkArea
          {...props}
          workspace={workspace}
          onSelect={() => {
            setTab("selection");
          }}
        />
        {panels !== null && (
          <SettingsColumn height={height} slots={slots}>
            {panels === undefined ? (
              <EditorSettings tab={tab} onTabChange={setTab} catalog={props.catalog} />
            ) : (
              <Stack sx={{ p: 1.5, gap: 1.5 }}>{panels}</Stack>
            )}
          </SettingsColumn>
        )}
      </Stack>
    </Box>
  );
}
