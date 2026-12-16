import { describe, expect, it } from "vitest";

import { createDocument } from "../../document";
import { EShapeErrorCode } from "../../errors";
import { dimensionDocument, shapeErrorOf, twoPartDocument } from "../../test-utils";
import { printSettings } from "../print-settings";
import { printContent, wrapText } from "./print-content";

describe("printContent", () => {
  it("place le bloc de calibration à l'origine sans pièce", () => {
    const content = printContent(createDocument(), {}, printSettings({}));
    expect(content.contours).toEqual([]);
    expect(content.calibration).toEqual({ corner: { x: 0, y: 0 }, size: 50 });
    expect(content.texts.map(({ text }) => text).join(" ")).toBe(
      "Ce carré doit mesurer 50 mm. Imprimez à 100 %, sans ajustement à la page.",
    );
    expect(content.box).toEqual({ minX: 0, minY: 0, maxX: 143, maxY: 50 });
  });

  it("place le bloc au-dessus des pièces, aligné à gauche, avec le titre", () => {
    const document = twoPartDocument();
    const content = printContent(
      document,
      {},
      printSettings({ title: "Essai", calibrationSize: 30 }),
    );
    expect(content.contours).toHaveLength(2);
    expect(content.calibration.corner.x).toBe(content.box.minX);
    expect(content.box.maxY).toBe(content.calibration.corner.y + 30);
    expect(content.texts.map(({ text }) => text)[0]).toBe("Essai");
    expect(content.texts[0]?.position.y).toBeGreaterThan(content.texts[1]?.position.y ?? 0);
  });

  it("agrandit le bloc vers le haut pour un long titre, sans descendre sur les pièces", () => {
    const document = twoPartDocument();
    const title = "Titre ".repeat(60);
    const content = printContent(document, {}, printSettings({ title, calibrationSize: 20 }));
    const lowest = Math.min(...content.texts.map(({ position }) => position.y));
    const short = printContent(document, {}, printSettings({ calibrationSize: 20 }));
    expect(lowest).toBeGreaterThan(short.calibration.corner.y - 10);
    expect(content.calibration.corner.y).toBeGreaterThan(short.calibration.corner.y);
    expect(content.box.maxY).toBe(content.calibration.corner.y + 20);
  });

  it("imprime les pièces demandées et leurs cotes, sauf si on les retire", () => {
    const document = dimensionDocument();
    const all = printContent(document, {}, printSettings({}));
    expect(all.dimensions.length).toBeGreaterThan(0);
    expect(printContent(document, {}, printSettings({ dimensions: false })).dimensions).toEqual([]);
    const first = document.parts[0]?.id ?? "";
    expect(printContent(document, { partIds: [first] }, printSettings({})).contours).toHaveLength(
      1,
    );
    expect(
      shapeErrorOf(() => printContent(document, { partIds: ["x"] }, printSettings({}))),
    ).toMatchObject({
      code: EShapeErrorCode.PART_NOT_FOUND,
    });
  });
});

describe("wrapText", () => {
  it("coupe entre les mots, sans couper un mot trop long", () => {
    expect(wrapText("un deux trois quatre", 9)).toEqual(["un deux", "trois", "quatre"]);
    expect(wrapText("  anticonstitutionnellement  ok ", 5)).toEqual([
      "anticonstitutionnellement",
      "ok",
    ]);
    expect(wrapText("", 5)).toEqual([]);
  });

  it("garde une largeur de texte minimale sur un papier étroit", () => {
    const settings = printSettings({
      paper: { width: 120, height: 200 },
      margin: 5,
      overlap: 5,
      calibrationSize: 90,
    });
    expect(printContent(createDocument(), {}, settings).box.maxX).toBe(90 + 3 + 30);
  });
});
