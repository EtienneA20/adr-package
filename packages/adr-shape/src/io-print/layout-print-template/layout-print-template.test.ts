import { describe, expect, it } from "vitest";

import { createContour, createRectanglePath } from "../../create";
import { createDocument, createPart } from "../../document";
import { EShapeErrorCode } from "../../errors";
import { shapeErrorOf } from "../../test-utils";
import { vec2 } from "../../vector";
import { EPaperOrientation } from "../paper-orientation";
import { EPaperSize } from "../paper-size";
import { layoutPrintTemplate } from "./layout-print-template";

const documentOf = (width: number, height: number) =>
  createDocument({
    parts: [createPart(createContour(createRectanglePath(vec2(0, 0), width, height)))],
  });

describe("layoutPrintTemplate", () => {
  it("donne la feuille orientée et la grille, sans écrire les pages", () => {
    expect(layoutPrintTemplate(documentOf(100, 100))).toEqual({
      paper: { width: 210, height: 297 },
      orientation: EPaperOrientation.PORTRAIT,
      columns: 1,
      rows: 1,
    });
    expect(layoutPrintTemplate(documentOf(600, 100), { paper: EPaperSize.A3 })).toMatchObject({
      orientation: EPaperOrientation.LANDSCAPE,
      columns: 2,
      rows: 1,
    });
  });

  it("refuse une option invalide", () => {
    expect(
      shapeErrorOf(() => layoutPrintTemplate(documentOf(10, 10), { margin: -2 })),
    ).toMatchObject({
      code: EShapeErrorCode.INVALID_ARGUMENT,
    });
  });
});
