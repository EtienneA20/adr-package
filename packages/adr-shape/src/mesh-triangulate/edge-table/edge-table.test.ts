import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { EdgeTable } from "./edge-table";

describe("EdgeTable", () => {
  it("associe une valeur à chaque arête orientée", () => {
    const table = new EdgeTable();
    table.set(0, 1, 10);
    table.set(0, 2, 20);
    table.set(0, 1, 11);
    expect(table.get(0, 1)).toBe(11);
    expect(table.get(1, 0)).toBeUndefined();
    expect(table.get(5, 0)).toBeUndefined();
    expect(table.has(0, 2)).toBe(true);
    expect(table.require(0, 2)).toBe(20);
    expect(table.targets(0)).toEqual([1, 2]);
    expect(table.targets(9)).toEqual([]);
  });

  it("retire une arête par échange avec la dernière", () => {
    const table = new EdgeTable();
    table.set(0, 1, 10);
    table.set(0, 2, 20);
    table.set(0, 3, 30);
    expect(table.delete(0, 1)).toBe(true);
    expect(table.delete(0, 1)).toBe(false);
    expect(table.delete(7, 1)).toBe(false);
    expect(table.targets(0)).toEqual([3, 2]);
    const seen: number[][] = [];
    table.forEach((a, b, value) => seen.push([a, b, value]));
    expect(seen).toEqual([
      [0, 3, 30],
      [0, 2, 20],
    ]);
  });

  it("lève INVALID_ARGUMENT pour une arête exigée absente", () => {
    expect(() => new EdgeTable().require(0, 1)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });
});
