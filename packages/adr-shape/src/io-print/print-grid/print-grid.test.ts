import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { EPaperOrientation } from "../paper-orientation";
import { printSettings } from "../print-settings";
import { printGrid, rowLetters } from "./print-grid";

const box = (width: number, height: number) => ({
  minX: -5,
  minY: 3,
  maxX: width - 5,
  maxY: height + 3,
});

describe("printGrid", () => {
  it("tient sur une page en portrait (tuile A4 : 190 × 270 mm)", () => {
    const grid = printGrid(box(190, 270), printSettings({}));
    expect(grid).toMatchObject({ columns: 1, rows: 1, orientation: EPaperOrientation.PORTRAIT });
    expect(grid.paper).toEqual({ width: 210, height: 297 });
    expect(grid.tile).toEqual({ width: 190, height: 270 });
    expect(grid.step).toEqual({ x: 180, y: 260 });
  });

  it("ajoute une page par pas au-delà de la première tuile", () => {
    const grid = printGrid(
      box(371, 100),
      printSettings({ orientation: EPaperOrientation.PORTRAIT }),
    );
    expect([grid.columns, grid.rows]).toEqual([3, 1]);
  });

  it("choisit le paysage s'il demande moins de pages, le portrait à égalité", () => {
    expect(printGrid(box(270, 150), printSettings({})).orientation).toBe(
      EPaperOrientation.LANDSCAPE,
    );
    expect(printGrid(box(100, 100), printSettings({})).orientation).toBe(
      EPaperOrientation.PORTRAIT,
    );
    const forced = printGrid(
      box(270, 150),
      printSettings({ orientation: EPaperOrientation.PORTRAIT }),
    );
    expect(forced.orientation).toBe(EPaperOrientation.PORTRAIT);
    expect(
      printGrid(box(10, 10), printSettings({ orientation: EPaperOrientation.LANDSCAPE })).paper,
    ).toEqual({ width: 297, height: 210 });
  });

  it("couvre tout le contenu avec le moins de pages possible", async () => {
    await fc.assert(
      fc.property(
        fc.double({ min: 1, max: 3000, noNaN: true }),
        fc.double({ min: 1, max: 3000, noNaN: true }),
        fc.constantFrom(EPaperOrientation.PORTRAIT, EPaperOrientation.LANDSCAPE),
        (width, height, orientation) => {
          const { columns, rows, tile, step } = printGrid(
            box(width, height),
            printSettings({ orientation }),
          );
          expect((columns - 1) * step.x + tile.width).toBeGreaterThanOrEqual(width - 1e-6);
          expect((rows - 1) * step.y + tile.height).toBeGreaterThanOrEqual(height - 1e-6);
          expect(columns === 1 || (columns - 2) * step.x + tile.width < width).toBe(true);
          expect(rows === 1 || (rows - 2) * step.y + tile.height < height).toBe(true);
        },
      ),
    );
  });
});

describe("rowLetters", () => {
  it("numérote les rangées comme les colonnes d'un tableur", () => {
    expect([0, 1, 25, 26, 27, 701, 702].map(rowLetters)).toEqual([
      "A",
      "B",
      "Z",
      "AA",
      "AB",
      "ZZ",
      "AAA",
    ]);
  });
});
