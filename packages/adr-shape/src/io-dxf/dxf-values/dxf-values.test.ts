import { describe, expect, it } from "vitest";

import { dxfLabel, dxfLayer, dxfNumber, dxfNumbers } from "./dxf-values";

const pairs = [
  { code: 5, value: "2A" },
  { code: 8, value: "Découpe" },
  { code: 40, value: "1.5" },
  { code: 40, value: "x" },
  { code: 41, value: "2" },
];

describe("dxf-values", () => {
  it("lit la première valeur d'un code, ou la valeur par défaut", () => {
    expect(dxfNumber(pairs, 40)).toBe(1.5);
    expect(dxfNumber(pairs, 42)).toBe(0);
    expect(dxfNumber(pairs, 42, 7)).toBe(7);
    expect(dxfNumber([{ code: 40, value: "abc" }], 40, 3)).toBe(3);
  });

  it("lit toutes les valeurs d'un code", () => {
    expect(dxfNumbers(pairs, 40)).toEqual([1.5, Number.NaN]);
    expect(dxfNumbers(pairs, 72)).toEqual([]);
  });

  it("donne le libellé et le calque d'une entité", () => {
    expect(dxfLabel({ type: "SPLINE", pairs, vertices: [] })).toBe("SPLINE #2A");
    expect(dxfLabel({ type: "LINE", pairs: [], vertices: [] })).toBe("LINE");
    expect(dxfLayer({ type: "LINE", pairs, vertices: [] })).toBe("Découpe");
    expect(dxfLayer({ type: "LINE", pairs: [], vertices: [] })).toBe("0");
  });
});
