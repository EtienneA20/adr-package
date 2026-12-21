import type { SxProps, Theme } from "@mui/material";
import type { ReactElement, ReactNode } from "react";

import type { IShapeDocument } from "../../document";
import type { IMaterialCatalog } from "../../material";
import { ExportMenu } from "../../mui-panels";
import {
  EEditorWorkspace,
  type IShapeUiLocale,
  SHAPE_UI_LOCALE_FR,
  ShapeUiLocaleProvider,
} from "../../mui-theme";
import {
  EEditorTool,
  type ICreateShapeEditorStoreOptions,
  type IShapeEditorStore,
  ShapeEditorProvider,
} from "../../react";
import type { ICanvasTheme, IShapeCanvasProps } from "../../react-konva";
import type { ISymmetryAxis } from "../../symmetry";
import { EditorLayout, type IShapeEditorSlots } from "../editor-layout";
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
  /** Titre affiché dans le bandeau. */
  readonly title?: ReactNode;
  /** Hauteur de la zone de travail, sans le bandeau (560 pixels par défaut). */
  readonly height?: number | string;
  /** Outils proposés (tous par défaut). */
  readonly tools?: readonly EEditorTool[];
  /** Axe de l'édition symétrique, proposée avec les outils. */
  readonly symmetryAxis?: ISymmetryAxis;
  /**
   * Catalogue de matériaux : avec lui, `MaterialPanel` s'ajoute aux réglages de la pièce
   * (mémoïser le catalogue).
   */
  readonly catalog?: IMaterialCatalog;
  /**
   * Aperçu 3D rendu par l'application, le plus souvent `ViewerControls` et `ShapeViewer`
   * (hauteur `100%`) : il lit le document courant avec `useShapeDocument`. Donné, le bandeau
   * propose le dessin, la 3D ou les deux.
   */
  readonly preview?: ReactNode;
  /** Espace de travail de départ avec un aperçu (dessin et 3D par défaut). */
  readonly defaultWorkspace?: EEditorWorkspace;
  /**
   * Colonne de droite, à la place des réglages par défaut (onglets « Pièce » et « Document ») ;
   * `null` pour aucune.
   */
  readonly panels?: ReactNode;
  /** Actions du bandeau (par défaut, `ShortcutHelp` et `ExportMenu`). */
  readonly toolbarActions?: ReactNode;
  /** Props passées au canevas (affichage de la grille, des règles, rendus…). */
  readonly canvasProps?: Omit<IShapeCanvasProps, "theme" | "width" | "height">;
  /** Styles de chaque zone : bandeau, outils, canevas, aperçu, réglages. */
  readonly slotProps?: IShapeEditorSlots;
  /** Styles MUI ajoutés au cadre de l'éditeur. */
  readonly sx?: SxProps<Theme>;
}

/**
 * Actions du bandeau par défaut : aide des raccourcis et menu d'export.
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
 * Éditeur de formes prêt à l'emploi, en un seul cadre : un bandeau (titre, annuler / rétablir,
 * actions), les outils nommés et groupés à gauche, le canevas (`ShapeCanvas`, thème dérivé du
 * thème MUI, clair ou sombre), et les réglages à droite. L'onglet « Pièce » ne montre que ce qui
 * concerne la sélection, « Document » le reste (pièces, problèmes, grille, calques), en panneaux
 * repliables. Avec `preview`, le dessin et la 3D se voient ensemble ou séparément. L'éditeur
 * s'adapte à sa propre largeur : étroit, ses zones s'empilent. Chaque panneau et `ShapeToolbar`
 * s'utilisent aussi seuls sous un `ShapeEditorProvider`. À placer sous le `ThemeProvider` MUI de
 * l'application (`AdrThemeProvider` d'`adr-react`).
 *
 * @param props - Voir {@link IShapeEditorProps}.
 * @returns L'éditeur.
 * @example
 * ```tsx
 * <ShapeEditor
 *   document={document}
 *   title="Plaque percée"
 *   options={{ onDocumentChange: save }}
 *   toolbarActions={<ExportMenu fileName="plaque" />}
 *   slotProps={{ panels: { sx: { width: 360 } } }}
 * />;
 * ```
 * @since 0.1.0
 */
export function ShapeEditor(props: IShapeEditorProps): ReactElement {
  const { document, store, options, locale = SHAPE_UI_LOCALE_FR } = props;
  const { defaultWorkspace = EEditorWorkspace.SPLIT, toolbarActions = <DefaultActions /> } = props;
  const { height = 560, tools = Object.values(EEditorTool), slotProps = {} } = props;
  return (
    <ShapeUiLocaleProvider locale={locale}>
      <ShapeEditorProvider
        store={store}
        document={document}
        options={{ ...options, locale: options?.locale ?? locale.editor }}
      >
        <EditorLayout
          title={props.title}
          actions={toolbarActions}
          height={height}
          tools={tools}
          symmetryAxis={props.symmetryAxis}
          panels={props.panels}
          catalog={props.catalog}
          preview={props.preview}
          defaultWorkspace={defaultWorkspace}
          canvasTheme={props.canvasTheme}
          canvasProps={props.canvasProps}
          slots={slotProps}
          sx={props.sx}
        />
      </ShapeEditorProvider>
    </ShapeUiLocaleProvider>
  );
}
