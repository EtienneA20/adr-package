import { Divider, Stack, type SxProps, type Theme } from "@mui/material";
import type { ReactElement, ReactNode } from "react";

import { mergeSx, TOUCH_TARGETS } from "../../mui-shared";
import { useShapeUiLocale } from "../../mui-theme";
import { EEditorTool } from "../../react";
import type { ISymmetryAxis } from "../../symmetry";
import {
  HistoryButtons,
  PolygonField,
  SnappingButton,
  SymmetryButton,
  ZoomButtons,
} from "../editor-controls";
import { ToolButtons } from "../tool-buttons";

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
  /** Outils proposés (tous par défaut). */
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
  /** Styles MUI ajoutés à la barre. */
  readonly sx?: SxProps<Theme>;
}

/**
 * Barre d'outils horizontale de l'éditeur (`role="toolbar"`) : « Sélection » et « Main », puis
 * les autres outils réunis en trois menus nommés (Formes, Points, Mesures) ; annuler / rétablir
 * (le libellé dit quelle action), zoom et ajustement de la vue, aimantation, édition symétrique,
 * puis les actions passées en enfants. L'outil Polygone montre son nombre de côtés. Chaque outil
 * garde aussi son raccourci clavier sur le canevas. À placer sous un `ShapeEditorProvider`, dans
 * une interface recomposée ; `ShapeEditor` a sa propre colonne d'outils.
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
  const locale = useShapeUiLocale().toolbar;
  return (
    <Stack
      role="toolbar"
      aria-label={locale.label}
      direction="row"
      sx={mergeSx({ alignItems: "center", flexWrap: "wrap", gap: 0.5 }, TOUCH_TARGETS, props.sx)}
    >
      <ToolButtons tools={tools} stacked={false} />
      <PolygonField />
      <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
      <HistoryButtons />
      {getViewSize && <ZoomButtons getViewSize={getViewSize} />}
      <SnappingButton />
      {symmetryAxis && <SymmetryButton axis={symmetryAxis} stacked={false} />}
      {children}
    </Stack>
  );
}
