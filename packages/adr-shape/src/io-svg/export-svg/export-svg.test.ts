import { describe, expect, it } from "vitest";

import { createCirclePath, createContour, createPath, createAnchor } from "../../create";
import { createDocument, createPart, freePlacement } from "../../document";
import { EShapeErrorCode } from "../../errors";
import { dimensionDocument, square, twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { exportSvg } from "./export-svg";

describe("exportSvg", () => {
  it("écrit un SVG 1:1 en millimètres, y retourné, un <path> par pièce", () => {
    const plate = createPart(createContour(square("o", vec2(0, 0), 10)), {
      id: "p1",
      name: "Plaque",
      placement: freePlacement(vec2(5, 2)),
    });
    expect(exportSvg(createDocument({ parts: [plate] }))).toBe(
      [
        '<svg xmlns="http://www.w3.org/2000/svg" width="10mm" height="10mm" viewBox="0 0 10 10">',
        '  <path id="p1" data-name="Plaque" d="M 0 10 L 10 10 L 10 0 L 0 0 L 0 10 Z" fill="none" stroke="#000" stroke-width="0.1" fill-rule="evenodd"/>',
        "</svg>",
        "",
      ].join("\n"),
    );
  });

  it("écrit trous, marge, décimales et style, échappés", () => {
    const svg = exportSvg(twoPartDocument(), {
      partIds: ["a"],
      margin: 1.25,
      decimals: 1,
      stroke: 'r"ed',
      strokeWidth: 0.05,
      fill: "<none>",
    });
    expect(svg).toContain('width="12.5mm" height="12.5mm" viewBox="0 0 12.5 12.5"');
    expect(svg).toContain(
      'd="M 1.3 11.3 L 11.3 11.3 L 11.3 1.3 L 1.3 1.3 L 1.3 11.3 Z M 5.3 5.3 L 7.3 5.3 L 7.3 7.3 L 5.3 7.3 L 5.3 5.3 Z"',
    );
    expect(svg).toContain('fill="&lt;none&gt;" stroke="r&quot;ed" stroke-width="0.1"');
    expect(svg).not.toContain('id="b"');
  });

  it("écrit les pièces ancrées dans le repère du document, dans l'ordre du document", () => {
    const svg = exportSvg(twoPartDocument(), { partIds: ["b", "a"] });
    expect(svg.indexOf('id="a"')).toBeLessThan(svg.indexOf('id="b"'));
    // a occupe x ∈ [20, 30] ; b, posée sur son coin (30, 0), x ∈ [30, 35].
    expect(svg).toContain('width="15mm" height="10mm"');
    expect(svg).toContain('d="M 10 10 L 15 10 L 15 5 L 10 5 L 10 10 Z"');
  });

  it("écrit les arcs en A, avec le drapeau de sens inversé par le retournement", () => {
    const circle = createPart(createContour(createCirclePath(vec2(0, 0), 5)), { id: "c" });
    const svg = exportSvg(createDocument({ parts: [circle] }));
    expect(svg).toContain('width="10mm" height="10mm"');
    expect(svg).toMatch(/d="M 10 5 A 5 5 0 0 0 [\d.]+ [\d.]+ A 5 5 0 0 0 /);
  });

  it("écrit un arc horaire avec le drapeau 1 et un grand arc avec large-arc 1", () => {
    const from = createAnchor(vec2(5, 0), {
      createId: () => "a0",
      arc: { center: vec2(0, 0), radius: 5, startAngle: 0, sweepAngle: -1.5 * Math.PI },
    });
    const to = createAnchor(vec2(0, 5), { createId: () => "a1" });
    const part = createPart(createContour(createPath([from, to], true)), { id: "arc" });
    const svg = exportSvg(createDocument({ parts: [part] }));
    expect(svg).toContain('width="10mm" height="10mm" viewBox="0 0 10 10"');
    expect(svg).toContain('d="M 10 5 A 5 5 0 1 1 5 0 L 10 5 Z"');
  });

  it("écrit les segments courbes sans origine d'arc en C", () => {
    const a = createAnchor(vec2(0, 0), { createId: () => "a", handleOut: vec2(0, 2) });
    const b = createAnchor(vec2(4, 0), { createId: () => "b", handleIn: vec2(0, 2) });
    const part = createPart(createContour(createPath([a, b], true)), { id: "p" });
    expect(exportSvg(createDocument({ parts: [part] }))).toContain(
      'd="M 0 1.5 C 0 -0.5 4 -0.5 4 1.5 L 0 1.5 Z"',
    );
  });

  it("écrit les cotes des pièces exportées dans un groupe au-dessus des pièces", () => {
    const svg = exportSvg(dimensionDocument(), { dimensions: true, decimals: 2 });
    expect(svg.match(/<g data-dimension=/g)).toHaveLength(6);
    expect(svg).toContain(
      '<g data-role="dimensions" fill="none" stroke="#000" stroke-width="0.1" font-size="3.5" text-anchor="middle">',
    );
    expect(svg).toContain(">10 mm</text>");
    expect(svg).toContain(">R 5 mm</text>");
    expect(svg.indexOf('data-role="dimensions"')).toBeGreaterThan(svg.lastIndexOf("<path id="));
    const onlyA = exportSvg(dimensionDocument(), { dimensions: true, partIds: ["a"] });
    expect(onlyA.match(/data-dimension="([^"]+)"/g)).toEqual([
      'data-dimension="longueur"',
      'data-dimension="bord"',
      'data-dimension="largeur"',
    ]);
  });

  it("agrandit la boîte englobante pour les cotes et tourne le texte d'une hauteur", () => {
    const part = createPart(createContour(square("o", vec2(0, 0), 10)), { id: "p" });
    const height = {
      id: "h",
      kind: "extent",
      partId: "p",
      axis: "y",
      offset: 4,
      drive: "none",
    } as const;
    const document = createDocument({ parts: [part], dimensions: [height] });
    const svg = exportSvg(document, { dimensions: true, dimensionFontSize: 2 });
    expect(exportSvg(document)).toContain('width="10mm" height="10mm"');
    expect(svg).not.toContain('width="10mm"');
    expect(svg).toMatch(/transform="rotate\(-90 /);
    expect(svg).toMatch(/<path d="M [^"]+ Z" fill="#000" stroke="none"\/>/);
  });

  it("n'écrit aucun groupe de cotes sans cote exportée", () => {
    const svg = exportSvg(dimensionDocument(), { dimensions: true, partIds: ["b"] });
    expect(svg).not.toContain("<g");
    expect(exportSvg(dimensionDocument())).not.toContain("<g");
  });

  it("écrit un SVG vide pour un document sans pièce", () => {
    expect(exportSvg(createDocument(), { margin: 2 })).toContain(
      'width="4mm" height="4mm" viewBox="0 0 4 4">\n</svg>',
    );
  });

  it("lève PART_NOT_FOUND pour une pièce demandée absente", () => {
    expect(() => exportSvg(twoPartDocument(), { partIds: ["z"] })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.PART_NOT_FOUND }),
    );
  });

  it.each([
    { decimals: 16 },
    { decimals: 1.5 },
    { decimals: -1 },
    { margin: -1 },
    { margin: Number.NaN },
    { strokeWidth: -0.1 },
    { strokeWidth: Number.POSITIVE_INFINITY },
    { dimensionFontSize: 0 },
  ])("refuse l'option %o (INVALID_ARGUMENT)", (options) => {
    expect(() => exportSvg(twoPartDocument(), options)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });
});
