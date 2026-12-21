import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { ELengthUnit } from "../../units";
import { rulerTicks } from "./ruler-ticks";

const MM = { unit: ELengthUnit.MILLIMETER, decimalSeparator: "," };

describe("rulerTicks", () => {
  it("place des graduations principales étiquetées à un pas rond, et quatre secondaires entre", () => {
    const ticks = rulerTicks({ ...MM, origin: 0, scale: 4, length: 200 });
    const labelled = ticks.filter((tick) => tick.label !== undefined);
    // 60 px au moins entre principales : 20 mm à 4 px / mm.
    expect(labelled.map(({ label }) => label)).toEqual(["0", "20", "40"]);
    expect(labelled.map(({ position }) => position)).toEqual([0, 80, 160]);
    // Une graduation tous les 4 mm sur 50 mm.
    expect(ticks).toHaveLength(13);
  });

  it("gère une règle dont les valeurs croissent vers le haut", () => {
    const ticks = rulerTicks({ ...MM, origin: 100, scale: -10, length: 100 });
    const labelled = ticks.filter((tick) => tick.label !== undefined);
    expect(labelled.map(({ label }) => label)).toEqual(["10", "0"]);
    expect(labelled.map(({ position }) => position)).toEqual([0, 100]);
  });

  it("étiquette dans l'unité d'affichage, avec le séparateur décimal", () => {
    // 5 px / mm = 127 px / pouce : pas d'un demi-pouce sur 2,36 pouces.
    const inches = rulerTicks({
      unit: ELengthUnit.INCH,
      decimalSeparator: ",",
      origin: 0,
      scale: 5,
      length: 300,
    });
    expect(inches.filter((tick) => tick.label !== undefined).map(({ label }) => label)).toEqual([
      "0",
      "0,5",
      "1",
      "1,5",
      "2",
    ]);
  });

  it("garde des graduations principales espacées d'au moins 60 px, dans la règle", async () => {
    await fc.assert(
      fc.property(
        fc.double({ min: 0.01, max: 1000, noNaN: true }),
        fc.double({ min: -1e4, max: 1e4, noNaN: true }),
        (scale, origin) => {
          const ticks = rulerTicks({ ...MM, origin, scale, length: 800 });
          const labelled = ticks.filter((tick) => tick.label !== undefined);
          for (const [index, tick] of labelled.slice(1).entries()) {
            expect(tick.position - (labelled[index]?.position ?? 0)).toBeGreaterThanOrEqual(
              60 - 1e-6,
            );
          }
          for (const { position } of ticks) {
            expect(position).toBeGreaterThanOrEqual(-1e-6);
            expect(position).toBeLessThanOrEqual(800 + 1e-6);
          }
        },
      ),
    );
  });
});
