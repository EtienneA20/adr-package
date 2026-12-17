import { Button, Menu, MenuItem } from "@mui/material";
import { type ReactElement, useId, useState } from "react";

import type { IShapeDocument } from "../../document";
import { DownloadIcon } from "../../mui-icons";
import { fillText } from "../../mui-shared";
import { useShapeUiLocale } from "../../mui-theme";
import { useShapeDocument, useShapeEditorStore } from "../../react";
import { defaultExportFormats } from "../default-export-formats";
import type { IExportedFile, IExportFormat } from "../export-format";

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
 * Écrit le document dans un format, en `Blob`.
 *
 * @param format - Format.
 * @param document - Document.
 * @returns Le contenu.
 */
async function writeFile(format: IExportFormat, document: IShapeDocument): Promise<Blob> {
  const content = await format.write(document);
  return content instanceof Blob ? content : new Blob([content], { type: format.mimeType });
}

/**
 * Message d'une raison d'échec.
 *
 * @param error - Raison.
 * @returns Le message.
 */
function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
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
 * choisi puis téléchargé (ou passé à `onExport`). Un export asynchrone (PNG, modèles 3D)
 * désactive le bouton jusqu'à sa fin ; le début, la fin et un échec sont annoncés dans la
 * région `aria-live` de l'éditeur. À placer sous un `ShapeEditorProvider` (`ShapeToolbar`
 * l'affiche par défaut).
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
  const store = useShapeEditorStore();
  const { document } = useShapeDocument();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [busy, setBusy] = useState(false);
  const menuId = useId();
  const choices = formats ?? defaultExportFormats(locale);
  const close = (): void => {
    setAnchor(null);
  };
  const run = async (format: IExportFormat): Promise<void> => {
    close();
    setBusy(true);
    store.announce(fillText(locale.export.busy, { format: format.label }));
    try {
      const name = `${fileName}.${format.extension}`;
      onExport({ name, blob: await writeFile(format, document), format });
      store.announce(fillText(locale.export.done, { name }));
    } catch (error) {
      store.announce(fillText(locale.export.error, { message: messageOf(error) }));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <Button
        size="small"
        startIcon={<DownloadIcon />}
        aria-haspopup="menu"
        aria-expanded={anchor !== null}
        aria-controls={anchor ? menuId : undefined}
        aria-busy={busy}
        disabled={busy}
        onClick={(event) => {
          setAnchor(event.currentTarget);
        }}
      >
        {locale.export.button}
      </Button>
      <Menu id={menuId} anchorEl={anchor} open={anchor !== null} onClose={close}>
        {choices.map((format) => (
          <MenuItem key={format.id} onClick={() => void run(format)}>
            {format.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
