import type { IShapeDocument } from "../../document";
import { exportDxf, type IDxfExportOptions } from "../../io-dxf";
import { exportPrintTemplate, type IPrintTemplateOptions } from "../../io-print";
import { exportSvg } from "../../io-svg";
import type { IMeshOptions } from "../../mesh";
import type { IShapeUiLocale } from "../../mui-theme";
import { serializeDocument } from "../../serialize";
import type { IExportFormat } from "../export-format";
import { type IPngExportOptions, svgToPng } from "../svg-to-png";

/**
 * Réglages des formats de {@link defaultExportFormats}.
 *
 * @example
 * ```ts
 * const options: IDefaultExportFormatsOptions = {
 *   png: { width: 1600 },
 *   print: { paper: EPaperSize.LETTER },
 *   dxf: { version: EDxfVersion.R2000 },
 * };
 * ```
 * @since 0.1.0
 */
export interface IDefaultExportFormatsOptions {
  /** Image PNG : largeur ou densité, fond. */
  readonly png?: IPngExportOptions;
  /** Gabarit imprimable (les textes imprimés viennent de la locale, sauf s'ils sont fournis). */
  readonly print?: IPrintTemplateOptions;
  /** DXF : version, calques, précision. */
  readonly dxf?: IDxfExportOptions;
  /** Maillage des modèles 3D (STL, GLB). */
  readonly mesh?: IMeshOptions;
}

/**
 * Contenu binaire d'un fichier, dans un `Blob`.
 *
 * @param bytes - Octets.
 * @param type - Type MIME.
 * @returns Le fichier.
 */
function binary(bytes: Uint8Array, type: string): Blob {
  return new Blob([bytes.slice()], { type });
}

/**
 * Formats 3D : `/mesh` est chargé à la demande (`import()`), sans alourdir `/mui`.
 *
 * @param locale - Locale des libellés.
 * @param options - Réglages du maillage.
 * @returns Les formats STL et GLB.
 */
function meshFormats(locale: IShapeUiLocale, options: IMeshOptions | undefined): IExportFormat[] {
  const meshOf = async (document: IShapeDocument) => {
    const mesh = await import("../../mesh");
    return { mesh, data: mesh.meshDocument(document, options) };
  };
  return [
    {
      id: "stl",
      label: locale.export.stl,
      extension: "stl",
      mimeType: "model/stl",
      write: async (document) => {
        const { mesh, data } = await meshOf(document);
        const content = mesh.exportStl(data);
        return typeof content === "string" ? content : binary(content, "model/stl");
      },
    },
    {
      id: "glb",
      label: locale.export.glb,
      extension: "glb",
      mimeType: "model/gltf-binary",
      write: async (document) => {
        const { mesh, data } = await meshOf(document);
        return binary(mesh.exportGlb(data), "model/gltf-binary");
      },
    },
  ];
}

/**
 * Formats d'export par défaut, libellés dans la locale donnée : SVG à l'échelle 1:1
 * (`exportSvg`), document JSON (`serializeDocument`, relisible par `parseShapeDocument` de
 * `/schema`), DXF (`exportDxf`), image PNG (rastérisation de l'SVG dans le navigateur),
 * gabarit imprimable HTML (`exportPrintTemplate`, textes de la locale), modèles 3D STL et GLB
 * (`/mesh`, chargé au moment de l'export). À filtrer ou compléter selon l'application.
 *
 * @param locale - Locale des libellés et des textes du gabarit.
 * @param options - Réglages des formats PNG, gabarit, DXF et maillage.
 * @returns Les formats.
 * @example
 * ```tsx
 * const locale = useShapeUiLocale();
 * const formats = defaultExportFormats(locale, { png: { width: 1600 } });
 * <ExportMenu formats={formats.filter(({ id }) => id !== "glb")} />;
 * ```
 * @since 0.1.0
 */
export function defaultExportFormats(
  locale: IShapeUiLocale,
  options: IDefaultExportFormatsOptions = {},
): IExportFormat[] {
  const { export: texts } = locale;
  return [
    {
      id: "svg",
      label: texts.svg,
      extension: "svg",
      mimeType: "image/svg+xml",
      write: (document) => exportSvg(document),
    },
    {
      id: "json",
      label: texts.json,
      extension: "json",
      mimeType: "application/json",
      write: (document) => serializeDocument(document),
    },
    {
      id: "dxf",
      label: texts.dxf,
      extension: "dxf",
      mimeType: "application/dxf",
      write: (document) => exportDxf(document, options.dxf),
    },
    {
      id: "png",
      label: texts.png,
      extension: "png",
      mimeType: "image/png",
      write: (document) => svgToPng(exportSvg(document), options.png),
    },
    {
      id: "print",
      label: texts.print,
      extension: "html",
      mimeType: "text/html",
      write: (document) =>
        exportPrintTemplate(document, {
          ...options.print,
          texts: { ...texts.printTexts, ...options.print?.texts },
        }).html,
    },
    ...meshFormats(locale, options.mesh),
  ];
}
