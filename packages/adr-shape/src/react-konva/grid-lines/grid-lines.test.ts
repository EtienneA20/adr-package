import { describe, expect, it } from "vitest";

import { vec2 } from "../../vector";
import { gridLines } from "./grid-lines";

const SIZE = { width: 100, height: 50 };

describe("gridLines", () => {
  it("calcule les lignes principales et secondaires visibles, sans doublon", () => {
    const lines = gridLines(
      { spacing: 10, subdivisions: 2 },
      { zoom: 2, offset: vec2(0, 50) },
      SIZE,
    );
    expect(lines.majorX).toEqual([0, 20, 40, 60, 80, 100]);
    expect(lines.minorX).toEqual([10, 30, 50, 70, 90]);
    // L'axe y du document monte : ses lignes viennent du bas de l'écran vers le haut.
    expect(lines.majorY).toEqual([50, 30, 10]);
    expect(lines.minorY).toEqual([40, 20, 0]);
  });

  it("omet une famille trop serrée, ou sans subdivision", () => {
    const dense = gridLines(
      { spacing: 10, subdivisions: 10 },
      { zoom: 1, offset: vec2(0, 0) },
      SIZE,
    );
    expect(dense.minorX).toEqual([]);
    expect(dense.majorX).toHaveLength(11);
    const plain = gridLines(
      { spacing: 10, subdivisions: 1 },
      { zoom: 2, offset: vec2(0, 0) },
      SIZE,
    );
    expect(plain.minorX).toEqual([]);
  });
});
