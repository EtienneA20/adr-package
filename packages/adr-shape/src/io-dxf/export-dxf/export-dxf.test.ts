import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { createContour } from "../../create";
import { createDocument, createPart, type IShapeDocument } from "../../document";
import { EShapeErrorCode } from "../../errors";
import { contourArea, pathLength } from "../../measure";
import type { IPath } from "../../path";
import {
  arcPathArbitrary,
  shapeErrorOf,
  starPathArbitrary,
  twoPartDocument,
} from "../../test-utils";
import { EDxfVersion } from "../dxf-version";
import { importDxf } from "../import-dxf";
import { exportDxf } from "./export-dxf";

const documentOf = (path: IPath): IShapeDocument =>
  createDocument({ parts: [createPart(createContour(path), { id: "p", name: "Pièce" })] });

/** Somme des balayages des origines d'arc, en valeur absolue. */
const totalSweep = (path: IPath | undefined) =>
  path?.anchors.reduce((sum, { arc }) => sum + Math.abs(arc?.sweepAngle ?? 0), 0);

const areas = (document: IShapeDocument) =>
  document.parts.map(({ contour }) => contourArea(contour));

describe("exportDxf", () => {
  it("relit les pièces placées, leurs trous et leurs calques (R12 par défaut)", () => {
    const document = twoPartDocument();
    const text = exportDxf(document);
    expect(text).toContain("AC1009");
    const { document: read, warnings } = importDxf(text);
    expect(warnings).toEqual([]);
    expect(read.parts.map(({ name }) => name)).toEqual(["Socle", "Bras"]);
    expect(read.parts[0]?.contour.holes).toHaveLength(1);
    expect(areas(read)).toEqual(areas(document).map((area) => expect.closeTo(area, 6) as number));
    expect(
      read.parts[0]?.contour.outer.anchors
        .map(({ position }) => position.x)
        .sort((a, b) => a - b)[0],
    ).toBeCloseTo(20, 9);
  });

  it("exporte les pièces demandées, sur les calques choisis", () => {
    const text = exportDxf(twoPartDocument(), {
      partIds: ["b"],
      layerName: (part) => `Calque ${part.id}`,
      version: EDxfVersion.R2000,
    });
    const { document } = importDxf(text);
    expect(document.parts.map(({ name }) => name)).toEqual(["Calque_b"]);
  });

  it("garde les arcs exacts, en cercles ou en renflements", async () => {
    await fc.assert(
      fc.property(
        arcPathArbitrary().filter(({ closed }) => closed),
        fc.constantFrom(EDxfVersion.R12, EDxfVersion.R2000),
        (path, version) => {
          const document = documentOf(path);
          const read = importDxf(exportDxf(document, { version })).document;
          const outer = read.parts[0]?.contour.outer;
          expect(totalSweep(outer)).toBeCloseTo(totalSweep(path) ?? 0, 6);
          expect(areas(read)[0]).toBeCloseTo(areas(document)[0] ?? 0, 3);
        },
      ),
    );
  });

  it("relit exactement les cubiques en R2000", async () => {
    await fc.assert(
      fc.property(starPathArbitrary({ curved: true }), (path) => {
        const read = importDxf(
          exportDxf(documentOf(path), { version: EDxfVersion.R2000 }),
        ).document;
        const outer = read.parts[0]?.contour.outer;
        expect(outer?.anchors).toHaveLength(path.anchors.length);
        expect(pathLength(outer ?? path)).toBeCloseTo(pathLength(path), 4);
      }),
    );
  });

  it("aplatit les cubiques à la tolérance près en R12", async () => {
    await fc.assert(
      fc.property(starPathArbitrary({ curved: true }), (path) => {
        const read = importDxf(exportDxf(documentOf(path), { tolerance: 0.05 })).document;
        const difference = Math.abs((areas(read)[0] ?? 0) - contourArea(createContour(path)));
        expect(difference).toBeLessThan(pathLength(path) * 0.06);
      }),
    );
  });

  it("refuse une pièce inconnue ou une option invalide", () => {
    const document = twoPartDocument();
    expect(shapeErrorOf(() => exportDxf(document, { partIds: ["x"] }))).toMatchObject({
      code: EShapeErrorCode.PART_NOT_FOUND,
    });
    for (const options of [
      { version: "R14" as EDxfVersion },
      { decimals: 16 },
      { decimals: 1.5 },
      { tolerance: 0 },
    ]) {
      expect(shapeErrorOf(() => exportDxf(document, options))).toMatchObject({
        code: EShapeErrorCode.INVALID_ARGUMENT,
      });
    }
  });
});
