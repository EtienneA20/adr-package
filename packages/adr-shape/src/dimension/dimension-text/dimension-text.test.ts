import { describe, expect, it } from "vitest";

import { type Dimension, EDimensionDrive, EDimensionKind } from "../../document";
import { EAxis } from "../../edit";
import { EShapeErrorCode } from "../../errors";
import { ELengthUnit } from "../../units";
import { dimensionText } from "./dimension-text";

const extent: Dimension = {
  id: "w",
  kind: EDimensionKind.EXTENT,
  partId: "a",
  axis: EAxis.X,
  offset: 0,
  drive: EDimensionDrive.NONE,
};
const radius: Dimension = {
  id: "r",
  kind: EDimensionKind.RADIUS,
  at: { partId: "a", namedPoint: "p" },
  offset: 0,
  drive: EDimensionDrive.NONE,
};

describe("dimensionText", () => {
  it("écrit la valeur arrondie, avec une virgule et l'unité", () => {
    expect(dimensionText(extent, 210, ELengthUnit.MILLIMETER)).toBe("210 mm");
    expect(dimensionText(extent, 12.3456, ELengthUnit.MILLIMETER)).toBe("12,35 mm");
    expect(dimensionText(extent, 25.4, ELengthUnit.INCH)).toBe("1 in");
  });

  it("ajoute le libellé et le préfixe d'un rayon, et écrit ∞ pour un rayon infini", () => {
    expect(dimensionText({ ...extent, label: "Largeur" }, 5, ELengthUnit.CENTIMETER)).toBe(
      "Largeur : 0,5 cm",
    );
    expect(dimensionText(radius, 12.5, ELengthUnit.MILLIMETER)).toBe("R 12,5 mm");
    expect(dimensionText(radius, Infinity, ELengthUnit.MILLIMETER)).toBe("R ∞");
  });

  it("suit les décimales et le séparateur demandés", () => {
    const options = { decimals: 0, decimalSeparator: "." };
    expect(dimensionText(extent, 9.6, ELengthUnit.MILLIMETER, options)).toBe("10 mm");
    expect(dimensionText(extent, 9.65, ELengthUnit.MILLIMETER, { decimalSeparator: "." })).toBe(
      "9.65 mm",
    );
  });

  it("lève INVALID_ARGUMENT pour un nombre de décimales invalide", () => {
    for (const decimals of [-1, 1.5, 11]) {
      expect(() => dimensionText(extent, 1, ELengthUnit.MILLIMETER, { decimals })).toThrow(
        expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
      );
    }
  });
});
