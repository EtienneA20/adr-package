import type { IShapeDocument } from "../../document";

/**
 * Format proposé par `ExportMenu`.
 *
 * @example
 * ```ts
 * const dxf: IExportFormat = {
 *   id: "dxf-r2000",
 *   label: "DXF R2000",
 *   extension: "dxf",
 *   mimeType: "application/dxf",
 *   write: (document) => exportDxf(document, { version: EDxfVersion.R2000 }),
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
  /**
   * Produit le contenu du fichier à partir du document, éventuellement de façon asynchrone
   * (rastérisation, module chargé à la demande).
   */
  readonly write: (document: IShapeDocument) => string | Blob | Promise<string | Blob>;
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
