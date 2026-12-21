import { Box, Stack } from "@mui/material";
import { type ReactElement, type ReactNode, useRef } from "react";

import type { IShapeDocument } from "../../document";
import type { IMaterialCatalog } from "../../material";
import { MaterialPanel } from "../../mui-material";
import {
  AnchorInspector,
  ArrangePanel,
  DimensionPanel,
  ExportMenu,
  GridPanel,
  PartList,
  ReferenceImagePanel,
  SelectionInspector,
  ValidationPanel,
} from "../../mui-panels";
import { TOUCH_TARGETS } from "../../mui-shared";
import {
  type IShapeUiLocale,
  SHAPE_UI_LOCALE_FR,
  ShapeUiLocaleProvider,
  useMuiCanvasTheme,
} from "../../mui-theme";
import { VolumePanel } from "../../mui-volume";
import {
  type EEditorTool,
  type ICreateShapeEditorStoreOptions,
  type IShapeEditorStore,
  ShapeEditorProvider,
} from "../../react";
import { type ICanvasTheme, type IShapeCanvasProps, ShapeCanvas } from "../../react-konva";
import type { ISymmetryAxis } from "../../symmetry";
import { ShapeToolbar } from "../shape-toolbar";
import { ShortcutHelp } from "../shortcut-help";

/**
 * Props de {@link ShapeEditor}.
 *
 * @example
 * ```tsx
 * const props: IShapeEditorProps = { document, height: 640 };
 * ```
 * @since 0.1.0
 */
export interface IShapeEditorProps {
  /** Document de départ (ignoré si `store` est donné ; document vide par défaut). */
  readonly document?: IShapeDocument;
  /** Store créé par l'application (`createShapeEditorStore`), pour le lire hors de l'éditeur. */
  readonly store?: IShapeEditorStore;
  /** Options du store créé par l'éditeur (`onDocumentChange`, historique, aimantation…). */
  readonly options?: ICreateShapeEditorStoreOptions;
  /** Textes de l'interface (`SHAPE_UI_LOCALE_FR` par défaut). */
  readonly locale?: IShapeUiLocale;
  /** Thème du canevas (dérivé du thème MUI par défaut, voir `useMuiCanvasTheme`). */
  readonly canvasTheme?: ICanvasTheme;
  /** Hauteur de la zone d'édition (560 pixels par défaut). */
  readonly height?: number | string;
  /** Outils proposés par la barre d'outils (tous par défaut). */
  readonly tools?: readonly EEditorTool[];
  /** Axe de l'édition symétrique proposée par la barre d'outils. */
  readonly symmetryAxis?: ISymmetryAxis;
  /**
   * Catalogue de matériaux : avec lui, le panneau `MaterialPanel` s'ajoute aux panneaux par
   * défaut (mémoïser le catalogue).
   */
  readonly catalog?: IMaterialCatalog;
  /** Panneaux latéraux (tous les panneaux de `/mui` par défaut ; `null` pour aucun). */
  readonly panels?: ReactNode;
  /** Actions de la barre d'outils (par défaut, `ShortcutHelp` et `ExportMenu`). */
  readonly toolbarActions?: ReactNode;
  /** Props passées au canevas (affichage de la grille, des règles, rendus…). */
  readonly canvasProps?: Omit<IShapeCanvasProps, "theme" | "width" | "height">;
}

/**
 * Panneaux affichés par défaut, du plus contextuel au plus général.
 *
 * @param catalog - Catalogue de matériaux, qui ajoute le panneau du matériau.
 * @returns Les panneaux.
 */
const defaultPanels = (catalog: IMaterialCatalog | undefined): ReactNode => (
  <>
    <SelectionInspector />
    <AnchorInspector />
    <ArrangePanel />
    <DimensionPanel />
    <VolumePanel />
    {catalog && <MaterialPanel catalog={catalog} />}
    <PartList />
    <ValidationPanel />
    <GridPanel />
    <ReferenceImagePanel />
  </>
);

/**
 * Actions de la barre d'outils par défaut : aide des raccourcis et menu d'export.
 *
 * @returns Les boutons.
 */
function DefaultActions(): ReactElement {
  return (
    <>
      <ShortcutHelp />
      <ExportMenu />
    </>
  );
}

/**
 * Éditeur de formes prêt à l'emploi : barre d'outils, canevas (`ShapeCanvas`, thème dérivé du
 * thème MUI, clair ou sombre) et panneaux latéraux (sélection, ancre, arrangement, cotes,
 * volume, matériau si un catalogue est fourni, pièces, problèmes, grille, calques), sous la
 * locale donnée. Sur un écran étroit, les panneaux passent sous le canevas. Tout se recompose : chaque panneau et la barre d'outils s'utilisent seuls
 * sous un `ShapeEditorProvider`. À placer sous le `ThemeProvider` MUI de l'application
 * (`AdrThemeProvider` d'`adr-react`).
 *
 * @param props - Voir {@link IShapeEditorProps}.
 * @returns L'éditeur.
 * @example
 * ```tsx
 * <ShapeEditor
 *   document={document}
 *   options={{ onDocumentChange: save }}
 *   toolbarActions={<ExportMenu fileName="plaque" />}
 * />;
 * ```
 * @since 0.1.0
 */
export function ShapeEditor(props: IShapeEditorProps): ReactElement {
  const { document, store, options, locale = SHAPE_UI_LOCALE_FR, canvasTheme } = props;
  const { height = 560, tools, symmetryAxis } = props;
  const panels = props.panels === undefined ? defaultPanels(props.catalog) : props.panels;
  const { toolbarActions = <DefaultActions />, canvasProps } = props;
  const derived = useMuiCanvasTheme();
  const canvas = useRef<HTMLDivElement>(null);
  const getViewSize = () => ({
    width: canvas.current?.clientWidth ?? 0,
    height: canvas.current?.clientHeight ?? 0,
  });
  return (
    <ShapeUiLocaleProvider locale={locale}>
      <ShapeEditorProvider
        store={store}
        document={document}
        options={{ ...options, locale: options?.locale ?? locale.editor }}
      >
        <Stack spacing={1.5}>
          <ShapeToolbar tools={tools} getViewSize={getViewSize} symmetryAxis={symmetryAxis}>
            {toolbarActions}
          </ShapeToolbar>
          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
            <Box
              ref={canvas}
              sx={{
                flex: { md: 1 },
                minWidth: 0,
                height,
                border: 1,
                borderColor: "divider",
                borderRadius: 1,
                overflow: "hidden",
              }}
            >
              <ShapeCanvas {...canvasProps} theme={canvasTheme ?? derived} />
            </Box>
            {panels !== null && (
              <Stack
                component="aside"
                spacing={1.5}
                sx={{
                  width: { md: 340 },
                  maxHeight: { md: height },
                  overflowY: { md: "auto" },
                  ...TOUCH_TARGETS,
                }}
              >
                {panels}
              </Stack>
            )}
          </Stack>
        </Stack>
      </ShapeEditorProvider>
    </ShapeUiLocaleProvider>
  );
}
