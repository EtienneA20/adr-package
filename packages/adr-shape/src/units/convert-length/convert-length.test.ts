import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { ELengthUnit } from "../length-unit";
import { convertLength, fromMillimeters, toMillimeters } from "./convert-length";

const UNITS = Object.values(ELengthUnit);

describe("convertLength", () => {
  it.each([
    [1, ELengthUnit.INCH, 25.4],
    [1, ELengthUnit.CENTIMETER, 10],
    [1, ELengthUnit.METER, 1000],
    [72, ELengthUnit.POINT, 25.4],
    [96, ELengthUnit.PIXEL, 25.4],
    [7, ELengthUnit.MILLIMETER, 7],
  ])("convertit %s %s en %s mm", (value, unit, expected) => {
    expect(convertLength(value, unit, ELengthUnit.MILLIMETER)).toBeCloseTo(expected, 12);
  });

  it("utilise la résolution fournie pour les pixels", () => {
    expect(convertLength(300, ELengthUnit.PIXEL, ELengthUnit.INCH, { dpi: 300 })).toBeCloseTo(1);
  });

  it("renvoie la valeur telle quelle entre unités identiques", () => {
    expect(convertLength(0.1, ELengthUnit.POINT, ELengthUnit.POINT)).toBe(0.1);
  });

  it("est réversible pour toute paire d'unités", async () => {
    await fc.assert(
      fc.property(
        fc.double({ min: -1e6, max: 1e6, noNaN: true }),
        fc.constantFrom(...UNITS),
        fc.constantFrom(...UNITS),
        (value, from, to) => {
          const back = convertLength(convertLength(value, from, to), to, from);
          expect(back).toBeCloseTo(value, 6);
        },
      ),
    );
  });

  it("refuse une valeur non finie", () => {
    expect(() => convertLength(Number.NaN, ELengthUnit.INCH, ELengthUnit.MILLIMETER)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });

  it("refuse une résolution nulle", () => {
    expect(() => convertLength(1, ELengthUnit.PIXEL, ELengthUnit.MILLIMETER, { dpi: 0 })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });
});

describe("toMillimeters", () => {
  it("convertit vers les millimètres", () => {
    expect(toMillimeters(21, ELengthUnit.CENTIMETER)).toBe(210);
  });
});

describe("fromMillimeters", () => {
  it("convertit depuis les millimètres", () => {
    expect(fromMillimeters(254, ELengthUnit.INCH)).toBeCloseTo(10, 12);
  });
});
