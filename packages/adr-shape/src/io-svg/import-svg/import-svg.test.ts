import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { createContour } from "../../create";
import { createDocument, createPart, freePlacement, partWorldContour } from "../../document";
import { EShapeErrorCode } from "../../errors";
import { contourArea, pathBounds, signedArea } from "../../measure";
import { arcPathArbitrary, sequentialIds, starPathArbitrary } from "../../test-utils";
import { vec2, vec2Sub } from "../../vector";
import { exportSvg } from "../export-svg";
import type { ISvgImportOptions } from "../svg-import-options";
import { ESvgImportWarningCode } from "../svg-import-warning-code";
import { importSvg } from "./import-svg";

/** SVG de 100 × 50 mm, une unité utilisateur par millimètre. */
const sheet = (content: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="100mm" height="50mm" viewBox="0 0 100 50">${content}</svg>`;

describe("importSvg", () => {
  it("lit une forme en millimètres, y vers le haut, avec son identifiant et son nom", () => {
    const { document, warnings } = importSvg(
      sheet(
        '<g transform="translate(10,0)"><rect id="plaque" data-name="Plaque" width="20" height="10"/></g>',
      ),
    );
    expect(warnings).toEqual([]);
    const [part] = document.parts;
    expect(part).toMatchObject({ id: "plaque", name: "Plaque" });
    expect(pathBounds(part!.contour.outer)).toEqual({ minX: 10, minY: 40, maxX: 30, maxY: 50 });
    expect(signedArea(part!.contour.outer)).toBeGreaterThan(0);
    expect(part?.placement).toEqual(freePlacement());
  });

  it("regroupe sous-tracés et éléments imbriqués en contours troués, bien orientés", () => {
    const { document } = importSvg(
      sheet(
        '<path id="cadre" d="M0 0 H40 V40 H0 Z M10 10 H30 V30 H10 Z"/><circle cx="50" cy="20" r="5"/><circle id="trou" cx="35" cy="5" r="2"/>',
      ),
    );
    expect(document.parts).toHaveLength(2);
    const [frame, disc] = document.parts;
    expect(frame?.contour.holes).toHaveLength(2);
    expect(frame?.contour.holes.every((hole) => signedArea(hole) < 0)).toBe(true);
    expect(contourArea(frame!.contour)).toBeCloseTo(1600 - 400 - Math.PI * 4, 2);
    expect(disc?.contour.outer.anchors.every(({ arc }) => arc?.radius !== undefined)).toBe(true);
  });

  it("nomme les pièces d'après data-name, puis id, et évite les identifiants en double", () => {
    const { document } = importSvg(
      sheet(
        '<rect id="a" width="1" height="1"/><rect id="a" x="5" width="1" height="1"/><path id="b" d="M10 0 h1 v1 h-1 Z M20 0 h1 v1 h-1 Z"/><rect x="30" width="1" height="1"/>',
      ),
      { createId: sequentialIds("n") },
    );
    expect(document.parts.map(({ id, name }) => [id, name])).toEqual([
      ["a", "a"],
      ["n8", "a"],
      ["b", "b"],
      ["n17", "b"],
      ["n22", "Pièce"],
    ]);
    // Le rect, horaire une fois y retourné, est réorienté dans le sens trigonométrique.
    expect(document.parts[0]?.contour.outer.anchors.map(({ id }) => id)).toEqual([
      "n3",
      "n2",
      "n1",
      "n0",
    ]);
  });

  it("rassemble les avertissements sans doublon", () => {
    const { warnings } = importSvg(
      '<svg><text/><text/><text id="x"/><line x2="1"/><ellipse rx="2" ry="1"/></svg>',
    );
    expect(warnings).toEqual([
      expect.objectContaining({ code: ESvgImportWarningCode.UNKNOWN_UNIT }),
      {
        code: ESvgImportWarningCode.UNSUPPORTED_ELEMENT,
        message: "Élément « text » ignoré.",
        element: "text",
      },
      expect.objectContaining({
        code: ESvgImportWarningCode.UNSUPPORTED_ELEMENT,
        element: "text#x",
      }),
      expect.objectContaining({ code: ESvgImportWarningCode.OPEN_PATH_IGNORED }),
      expect.objectContaining({ code: ESvgImportWarningCode.ELLIPTIC_ARC_APPROXIMATED }),
    ]);
    expect(warnings[0]).not.toHaveProperty("element");
  });

  it("convertit les pixels selon dpi sans unité physique", () => {
    const { document } = importSvg('<svg><rect width="72" height="72"/></svg>', { dpi: 72 });
    const bounds = pathBounds(document.parts[0]!.contour.outer);
    expect(bounds.maxX - bounds.minX).toBeCloseTo(25.4, 12);
  });

  it("accepte une racine préfixée svg:", () => {
    expect(importSvg('<svg:svg xmlns:svg="http://www.w3.org/2000/svg"/>').document.parts).toEqual(
      [],
    );
  });

  it.each([
    ["XML illisible", "<svg>", {}],
    ["racine qui n'est pas svg", "<html/>", {}],
    ["racine d'un autre espace de noms", "<x:svg/>", {}],
    ["trop d'éléments", `<svg>${"<g/>".repeat(10)}</svg>`, { maxElements: 5 }],
    ["trop d'octets", `<svg>${" ".repeat(100)}</svg>`, { maxBytes: 50 }],
    ["trop d'octets UTF-8", `<svg data-name="${"é".repeat(30)}"/>`, { maxBytes: 50 }],
  ])("refuse un fichier (%s) : INVALID_SVG", (_label, source, options: ISvgImportOptions) => {
    expect(() => importSvg(source, options)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_SVG }),
    );
  });

  it.each([{ tolerance: 0 }, { dpi: -1 }, { maxBytes: 1.5 }, { maxElements: 0 }])(
    "refuse l'option %o (INVALID_ARGUMENT)",
    (options) => {
      expect(() => importSvg("<svg/>", options)).toThrow(
        expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
      );
    },
  );

  it("relit un export : mêmes ancres et poignées, au micromètre près (propriété)", async () => {
    await fc.assert(
      fc.property(
        starPathArbitrary({ curved: true }),
        fc.double({ min: -Math.PI, max: Math.PI, noNaN: true }),
        fc.boolean(),
        (outer, rotation, mirrored) => {
          const part = createPart(createContour(outer), {
            id: "p",
            placement: freePlacement(vec2(3, -7), rotation, mirrored),
          });
          const document = createDocument({ parts: [part] });
          const world = partWorldContour(document, "p").outer;
          const imported = importSvg(exportSvg(document)).document.parts[0]?.contour.outer;
          expect(imported?.anchors).toHaveLength(world.anchors.length);
          const origin = world.anchors[0]!.position;
          const start = imported!.anchors[0]!.position;
          world.anchors.forEach((anchor, index) => {
            const read = imported!.anchors[index]!;
            const expected = vec2Sub(anchor.position, origin);
            const actual = vec2Sub(read.position, start);
            expect(Math.abs(actual.x - expected.x)).toBeLessThan(2e-3);
            expect(Math.abs(actual.y - expected.y)).toBeLessThan(2e-3);
            expect(Math.abs(read.handleOut.x - anchor.handleOut.x)).toBeLessThan(2e-3);
            expect(Math.abs(read.handleIn.y - anchor.handleIn.y)).toBeLessThan(2e-3);
          });
        },
      ),
      { numRuns: 40 },
    );
  });

  it("relit les arcs d'un export en vrais arcs, à la même aire (propriété)", async () => {
    await fc.assert(
      fc.property(
        arcPathArbitrary().filter(({ closed }) => closed),
        (outer) => {
          const document = createDocument({ parts: [createPart(createContour(outer))] });
          const contour = importSvg(exportSvg(document, { decimals: 6 })).document.parts[0]!
            .contour;
          expect(contour.outer.anchors.some(({ arc }) => arc)).toBe(true);
          const area = Math.abs(signedArea(outer));
          // Les arcs relus sont redécoupés (un quart de tour arrondi à 90,0001° en donne deux) :
          // l'aire des cubiques, à 3e-4 près de celle du cercle, change un peu.
          expect(Math.abs(contourArea(contour) - area) / area).toBeLessThan(1e-3);
        },
      ),
      { numRuns: 30 },
    );
  });

  it.each([
    ["un cercle démesuré", '<circle r="1e15"/>'],
    [
      "une échelle qui déborde",
      '<rect width="1" height="1" transform="scale(1e200) scale(1e200)"/>',
    ],
    ["une forme à plus d'1 km", '<rect x="2000000" width="5" height="5"/>'],
  ])("ignore et signale %s", (_, content) => {
    const { document, warnings } = importSvg(sheet(content));
    expect(document.parts).toEqual([]);
    expect(warnings.map(({ code }) => code)).toEqual([ESvgImportWarningCode.OUT_OF_RANGE]);
  });

  it("compte aussi les tracés d'un seul élément dans maxElements", () => {
    const text = sheet(`<path d="${"M0 0h1v1z".repeat(11)}"/>`);
    expect(importSvg(text, { maxElements: 11 }).document.parts).not.toEqual([]);
    expect(() => importSvg(text, { maxElements: 10 })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_SVG }),
    );
  });

  it("n'exporte jamais un nom lu comme du balisage", () => {
    const { document } = importSvg(
      sheet(
        '<rect id="r" data-name="&quot;>&lt;script>alert(1)&lt;/script>" width="5" height="5"/>',
      ),
    );
    expect(document.parts[0]?.name).toContain("<script>");
    expect(exportSvg(document)).not.toContain("<script");
  });
});
