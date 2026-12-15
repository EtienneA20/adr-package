import { Button, Menu, MenuItem } from "@mui/material";
import { type ReactElement, useId, useState } from "react";

import type { IShapeDocument } from "../../document";
import { exportSvg } from "../../io-svg";
import { DownloadIcon } from "../../mui-icons";
import { type IShapeUiLocale, useShapeUiLocale } from "../../mui-theme";
import { useShapeDocument } from "../../react";
import { serializeDocument } from "../../serialize";

/**
 * Format proposé par {@link ExportMenu}.
 *
 * @example
 * ```ts
 * const dxf: IExportFormat = {
 *   id: "dxf",
 *   label: "DXF (découpe)",
 *   extension: "dxf",
 *   mimeType: "application/dxf",
 *   write: (document) => exportDxf(document),
 * };
 * ```
 * @since 0.1.0
 */
export interface IExportFormat {
  /** Identifiant stable du format. */
  readonly id: string;
  /** Libellé de l'entrée du menu. */
  readonly label: string;
  /** Extension du fichier, sans point. */
  readonly extension: string;
  /** Type MIME du fichier. */
  readonly mimeType: string;
  /** Produit le contenu du fichier à partir du document. */
  readonly write: (document: IShapeDocument) => string | Blob;
}

/**
 * Fichier produit par un export, avant son téléchargement.
 *
 * @example
 * ```ts
 * const file: IExportedFile = { name: "forme.svg", blob: new Blob(["<svg/>"]), format };
 * ```
 * @since 0.1.0
 */
export interface IExportedFile {
  /** Nom du fichier, extension comprise. */
  readonly name: string;
  /** Contenu. */
  readonly blob: Blob;
  /** Format choisi. */
  readonly format: IExportFormat;
}

/**
 * Formats d'export par défaut : SVG à l'échelle 1:1 (`exportSvg`) et document JSON
 * (`serializeDocument`, relisible par `parseShapeDocument` de `/schema`), libellés dans la
 * locale donnée. À compléter avec des formats de l'application (DXF, gabarit imprimable…).
 *
 * @param locale - Locale des libellés.
 * @returns Les formats.
 * @example
 * ```tsx
 * const locale = useShapeUiLocale();
 * <ExportMenu formats={[...defaultExportFormats(locale), dxfFormat]} />;
 * ```
 * @since 0.1.0
 */
export function defaultExportFormats(locale: IShapeUiLocale): IExportFormat[] {
  return [
    {
      id: "svg",
      label: locale.export.svg,
      extension: "svg",
      mimeType: "image/svg+xml",
      write: (document) => exportSvg(document),
    },
    {
      id: "json",
      label: locale.export.json,
      extension: "json",
      mimeType: "application/json",
      write: (document) => serializeDocument(document),
    },
  ];
}

/**
 * Télécharge un fichier par un lien temporaire.
 *
 * @param file - Fichier exporté.
 */
function download({ name, blob }: IExportedFile): void {
  const url = URL.createObjectURL(blob);
  const link = window.document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

/**
 * Props de {@link ExportMenu}.
 *
 * @example
 * ```tsx
 * const props: IExportMenuProps = { fileName: "plaque", onExport: upload };
 * ```
 * @since 0.1.0
 */
export interface IExportMenuProps {
  /** Formats proposés (`defaultExportFormats(locale)` par défaut). */
  readonly formats?: readonly IExportFormat[];
  /** Nom des fichiers, sans extension (« forme » par défaut). */
  readonly fileName?: string;
  /** Reçoit le fichier au lieu de le télécharger (envoi au serveur, aperçu…). */
  readonly onExport?: (file: IExportedFile) => void;
}

/**
 * Bouton « Exporter » et son menu de formats : le document courant est écrit dans le format
 * choisi puis téléchargé (ou passé à `onExport`). À placer sous un `ShapeEditorProvider`
 * (`ShapeToolbar` l'affiche par défaut).
 *
 * @param props - Voir {@link IExportMenuProps}.
 * @returns Le bouton et son menu.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.
 * @example
 * ```tsx
 * <ShapeEditorProvider document={document}>
 *   <ExportMenu fileName="plaque" />
 * </ShapeEditorProvider>;
 * ```
 * @since 0.1.0
 */
export function ExportMenu({
  formats,
  fileName = "forme",
  onExport = download,
}: IExportMenuProps): ReactElement {
  const locale = useShapeUiLocale();
  const { document } = useShapeDocument();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const menuId = useId();
  const choices = formats ?? defaultExportFormats(locale);
  const close = (): void => {
    setAnchor(null);
  };
  return (
    <>
      <Button
        size="small"
        startIcon={<DownloadIcon />}
        aria-haspopup="menu"
        aria-expanded={anchor !== null}
        aria-controls={anchor ? menuId : undefined}
        onClick={(event) => {
          setAnchor(event.currentTarget);
        }}
      >
        {locale.export.button}
      </Button>
      <Menu id={menuId} anchorEl={anchor} open={anchor !== null} onClose={close}>
        {choices.map((format) => (
          <MenuItem
            key={format.id}
            onClick={() => {
              close();
              const content = format.write(document);
              const blob =
                content instanceof Blob ? content : new Blob([content], { type: format.mimeType });
              onExport({ name: `${fileName}.${format.extension}`, blob, format });
            }}
          >
            {format.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
