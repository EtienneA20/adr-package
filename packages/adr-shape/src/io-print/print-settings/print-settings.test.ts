import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { shapeErrorOf } from "../../test-utils";
import { EPaperOrientation } from "../paper-orientation";
import { EPaperSize } from "../paper-size";
import { fillPrintText, printSettings } from "./print-settings";

describe("printSettings", () => {
  it("complète les valeurs par défaut : A4, orientation automatique, textes français", () => {
    const settings = printSettings({});
    expect(settings).toMatchObject({
      paper: { width: 210, height: 297 },
      orientation: EPaperOrientation.AUTO,
      margin: 10,
      overlap: 10,
      calibrationSize: 50,
      dimensions: true,
      title: undefined,
    });
    expect(settings.texts.page).toBe("Page {label} ({index} / {count})");
  });

  it("met un format libre en portrait et fusionne les textes", () => {
    const settings = printSettings({
      paper: { width: 400, height: 300 },
      dimensions: false,
      title: "Plaque",
      texts: { assembly: "Assemble." },
    });
    expect(settings.paper).toEqual({ width: 300, height: 400 });
    expect(settings.texts.assembly).toBe("Assemble.");
    expect(settings.texts.calibration).toContain("{size}");
    expect(printSettings({ paper: EPaperSize.LETTER }).paper).toEqual({
      width: 215.9,
      height: 279.4,
    });
  });

  it("refuse une option invalide ou un papier trop petit", () => {
    for (const options of [
      { paper: "a5" as EPaperSize },
      { paper: { width: 0, height: 100 } },
      { orientation: "diagonal" as EPaperOrientation },
      { margin: -1 },
      { overlap: Number.NaN },
      { calibrationSize: 0 },
      { margin: 80 },
      { overlap: 200 },
      { calibrationSize: 190 },
    ]) {
      expect(shapeErrorOf(() => printSettings(options))).toMatchObject({
        code: EShapeErrorCode.INVALID_ARGUMENT,
      });
    }
    expect(shapeErrorOf(() => printSettings({ margin: 80 }))).toMatchObject({
      details: { name: "paper", overlap: 10 },
    });
  });
});

describe("fillPrintText", () => {
  it("remplace les jetons connus et garde les autres", () => {
    expect(fillPrintText("Page {label} / {count} {x}", { label: "A1", count: "4" })).toBe(
      "Page A1 / 4 {x}",
    );
  });
});
