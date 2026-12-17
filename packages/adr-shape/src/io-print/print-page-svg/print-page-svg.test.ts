import { describe, expect, it } from "vitest";

import { createContour, createRectanglePath } from "../../create";
import { createDocument, createPart } from "../../document";
import { vec2 } from "../../vector";
import { printContent } from "../print-content";
import { printGrid } from "../print-grid";
import { printSettings } from "../print-settings";
import { pageLabel, printPageSvg } from "./print-page-svg";

const contextOf = (width: number, height: number) => {
  const document = createDocument({
    parts: [createPart(createContour(createRectanglePath(vec2(0, 0), width, height)), { id: "p" })],
  });
  const settings = printSettings({ orientation: "portrait" });
  const content = printContent(document, {}, settings);
  return { content, grid: printGrid(content.box, settings), settings };
};

const count = (svg: string, text: string) => svg.split(text).length - 1;

describe("pageLabel", () => {
  it("donne la lettre de la rangée et le numéro de la colonne", () => {
    expect(pageLabel(0, 0)).toBe("A1");
    expect(pageLabel(1, 2)).toBe("B3");
  });
});

describe("printPageSvg", () => {
  it("écrit une page seule, aux dimensions du papier, sans repère ni consigne d'assemblage", () => {
    const svg = printPageSvg(contextOf(50, 50), 0, 0);
    expect(svg).toContain('width="210mm" height="297mm" viewBox="0 0 210 297"');
    expect(svg).toContain('<clipPath id="tile-A1">');
    expect(svg).toContain('data-role="calibration"');
    expect(svg).toContain("Page A1 (1 / 1)");
    expect(svg).not.toContain("Assemblez");
    expect(count(svg, 'data-role="mark"')).toBe(0);
  });

  it("place les repères des quatre voisines d'une page centrale", () => {
    const context = contextOf(500, 650);
    expect([context.grid.columns, context.grid.rows]).toEqual([3, 3]);
    const svg = printPageSvg(context, 1, 1);
    expect(count(svg, 'data-role="mark"')).toBe(4);
    expect(count(svg, 'data-role="overlap"')).toBe(4);
    for (const label of ["A2", "C2", "B1", "B3"]) expect(svg).toContain(`>${label}</text>`);
    expect(svg).toContain("Page B2 (5 / 9) Assemblez les pages en superposant les repères.");
  });

  it("place une croix au même point du dessin sur deux pages voisines", () => {
    const context = contextOf(300, 100);
    const { margin, overlap } = context.settings;
    const left = printPageSvg(context, 0, 0);
    const right = printPageSvg(context, 0, 1);
    const crossX = (svg: string) => Number(/data-role="mark" d="M ([\d.]+) /.exec(svg)?.[1]) + 3;
    expect(crossX(left) - margin - context.grid.step.x).toBeCloseTo(crossX(right) - margin, 9);
    expect(crossX(right)).toBeCloseTo(margin + overlap / 2, 9);
  });
});
