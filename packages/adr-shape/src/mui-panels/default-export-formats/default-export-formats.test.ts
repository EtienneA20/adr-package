import { afterEach, describe, expect, it, vi } from "vitest";

import { EPaperSize } from "../../io-print";
import { SHAPE_UI_LOCALE_EN, SHAPE_UI_LOCALE_FR } from "../../mui-theme";
import { twoPartDocument } from "../../test-utils";
import type { IExportFormat } from "../export-format";
import { defaultExportFormats } from "./default-export-formats";

const DOCUMENT = twoPartDocument();

/**
 * Format d'identifiant donné.
 *
 * @param formats - Formats.
 * @param id - Identifiant.
 * @returns Le format.
 */
function formatOf(formats: readonly IExportFormat[], id: string): IExportFormat {
  const format = formats.find((item) => item.id === id);
  if (!format) throw new Error(`format ${id} absent`);
  return format;
}

/**
 * Contenu d'un format écrit, en texte.
 *
 * @param format - Format.
 * @returns Le texte.
 */
async function textOf(format: IExportFormat): Promise<string> {
  const content = await format.write(DOCUMENT);
  return typeof content === "string" ? content : content.text();
}

describe("defaultExportFormats", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("propose tous les formats, libellés dans la locale", () => {
    expect(defaultExportFormats(SHAPE_UI_LOCALE_EN).map(({ id, label }) => [id, label])).toEqual([
      ["svg", "SVG at 1:1 scale"],
      ["json", "Document (JSON)"],
      ["dxf", "DXF (cutting)"],
      ["png", "PNG image"],
      ["print", "Printable template (HTML)"],
      ["stl", "STL 3D model"],
      ["glb", "GLB 3D model"],
    ]);
  });

  it("écrit le SVG, le JSON et le DXF avec ses réglages", async () => {
    const formats = defaultExportFormats(SHAPE_UI_LOCALE_FR, { dxf: { decimals: 2 } });
    expect(await textOf(formatOf(formats, "svg"))).toMatch(/^<svg/);
    expect(JSON.parse(await textOf(formatOf(formats, "json")))).toMatchObject({
      schemaVersion: 1,
    });
    const dxf = await textOf(formatOf(formats, "dxf"));
    expect(dxf).toContain("SECTION");
    expect(dxf).not.toMatch(/\n-?\d+\.\d{3,}\n/);
  });

  it("écrit le gabarit avec les textes de la locale, remplaçables", async () => {
    const english = await textOf(
      formatOf(
        defaultExportFormats(SHAPE_UI_LOCALE_EN, { print: { paper: EPaperSize.A3 } }),
        "print",
      ),
    );
    expect(english).toContain("This square must measure");
    const custom = await textOf(
      formatOf(
        defaultExportFormats(SHAPE_UI_LOCALE_EN, { print: { texts: { page: "Feuille {label}" } } }),
        "print",
      ),
    );
    expect(custom).toContain("Feuille A1");
    expect(custom).toContain("This square must measure");
  });

  it("charge /mesh à la demande pour les modèles STL et GLB", async () => {
    const formats = defaultExportFormats(SHAPE_UI_LOCALE_FR, { mesh: { maxEdgeLength: 20 } });
    const stl = await formatOf(formats, "stl").write(DOCUMENT);
    expect(stl).toBeInstanceOf(Blob);
    expect((stl as Blob).type).toBe("model/stl");
    const glb = (await formatOf(formats, "glb").write(DOCUMENT)) as Blob;
    expect(glb.type).toBe("model/gltf-binary");
    expect(new TextDecoder().decode((await glb.arrayBuffer()).slice(0, 4))).toBe("glTF");
  });

  it("rastérise le SVG pour le PNG", async () => {
    // URL d'objet simulée, comme dans svg-to-png.test.ts : celle que Vitest ajoute à jsdom ne
    // sait plus lire les Blob de jsdom 31.3.
    const create = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:svg");
    const revoke = vi.spyOn(URL, "revokeObjectURL").mockReturnValue(undefined);
    const toBlob = vi
      .spyOn(HTMLCanvasElement.prototype, "toBlob")
      .mockImplementation((callback) => {
        callback(new Blob(["png"], { type: "image/png" }));
      });
    vi.stubGlobal(
      "Image",
      vi.fn(function fakeImage() {
        const image = document.createElement("img");
        queueMicrotask(() => {
          image.onload?.(new Event("load"));
        });
        return image;
      }),
    );
    const png = await formatOf(defaultExportFormats(SHAPE_UI_LOCALE_FR), "png").write(DOCUMENT);
    expect((png as Blob).type).toBe("image/png");
    expect(toBlob).toHaveBeenCalledOnce();
    expect(revoke).toHaveBeenCalledWith("blob:svg");
    toBlob.mockRestore();
    create.mockRestore();
    revoke.mockRestore();
  });
});
