import { screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { renderInEditor } from "../../mui-test-utils";
import { SHAPE_UI_LOCALE_EN } from "../../mui-theme";
import { twoPartDocument } from "../../test-utils";
import { defaultExportFormats, ExportMenu, type IExportedFile } from "./export-menu";

describe("defaultExportFormats", () => {
  it("propose le SVG et le JSON, libellés dans la locale", () => {
    const formats = defaultExportFormats(SHAPE_UI_LOCALE_EN);
    expect(formats.map((format) => [format.id, format.label])).toEqual([
      ["svg", "SVG at 1:1 scale"],
      ["json", "Document (JSON)"],
    ]);
    const document = twoPartDocument();
    expect(formats[0]?.write(document)).toMatch(/^<svg/);
    expect(JSON.parse(formats[1]?.write(document) as string)).toMatchObject({ schemaVersion: 1 });
  });
});

describe("ExportMenu", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("ouvre le menu des formats et passe le fichier à onExport", async () => {
    const exported: IExportedFile[] = [];
    const { user } = renderInEditor(
      <ExportMenu fileName="plaque" onExport={(file) => exported.push(file)} />,
    );
    const button = screen.getByRole("button", { name: "Exporter" });
    expect(button).toHaveAttribute("aria-haspopup", "menu");
    await user.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    await user.click(screen.getByRole("menuitem", { name: "SVG à l'échelle 1:1" }));
    expect(exported[0]?.name).toBe("plaque.svg");
    expect(exported[0]?.blob.type).toBe("image/svg+xml");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("télécharge par défaut, et garde un Blob produit par le format", async () => {
    const createObjectURL = vi.fn(() => "blob:fichier");
    const revokeObjectURL = vi.fn();
    vi.stubGlobal("URL", Object.assign(URL, { createObjectURL, revokeObjectURL }));
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => undefined);
    const blob = new Blob(["DXF"], { type: "application/dxf" });
    const format = {
      id: "dxf",
      label: "DXF",
      extension: "dxf",
      mimeType: "application/dxf",
      write: () => blob,
    };
    const { user } = renderInEditor(<ExportMenu formats={[format]} />);
    await user.click(screen.getByRole("button", { name: "Exporter" }));
    await user.click(screen.getByRole("menuitem", { name: "DXF" }));
    expect(createObjectURL).toHaveBeenCalledWith(blob);
    expect(click).toHaveBeenCalledOnce();
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:fichier");
  });
});
