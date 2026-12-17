import { describe, expect, it } from "vitest";

import { createContour, createRectanglePath } from "../../create";
import { createDocument, createPart } from "../../document";
import { EShapeErrorCode } from "../../errors";
import { shapeErrorOf, twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { EPaperOrientation } from "../paper-orientation";
import { exportPrintTemplate } from "./export-print-template";

const documentOf = (width: number, height: number) =>
  createDocument({
    parts: [createPart(createContour(createRectanglePath(vec2(0, 0), width, height)))],
  });

describe("exportPrintTemplate", () => {
  it("écrit une page par case de la grille, rangée par rangée", () => {
    const template = exportPrintTemplate(documentOf(500, 300), {
      orientation: EPaperOrientation.PORTRAIT,
    });
    expect([template.columns, template.rows]).toEqual([3, 2]);
    expect(template.pages.map(({ label }) => label)).toEqual(["A1", "A2", "A3", "B1", "B2", "B3"]);
    expect(template.pages[4]).toMatchObject({ row: 1, column: 1 });
    expect(template.pages[0]?.svg.startsWith("<svg")).toBe(true);
  });

  it("écrit un document HTML imprimable à l'échelle, une feuille par page", () => {
    const { html } = exportPrintTemplate(twoPartDocument(), { title: "Socle <v2>" });
    expect(html.startsWith("<!DOCTYPE html>")).toBe(true);
    expect(html).toContain("@page { size: 210mm 297mm; margin: 0 }");
    expect(html).toContain("<title>Socle &lt;v2&gt;</title>");
    expect(html).toContain('<div class="page" data-page="A1">');
    expect(html).toContain(">Socle &lt;v2&gt;</text>");
    expect(exportPrintTemplate(createDocument()).html).toContain("<title>Gabarit</title>");
  });

  it("refuse un gabarit de plus de 400 pages", () => {
    expect(shapeErrorOf(() => exportPrintTemplate(documentOf(10_000, 10_000)))).toMatchObject({
      code: EShapeErrorCode.INVALID_ARGUMENT,
      details: { maxPages: 400 },
    });
  });
});
