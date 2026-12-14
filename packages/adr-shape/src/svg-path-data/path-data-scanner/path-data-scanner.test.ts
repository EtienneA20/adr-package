import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { NumberScanner } from "./path-data-scanner";

const numbers = (text: string) => {
  const scanner = new NumberScanner(text, "Liste");
  const values: number[] = [];
  while (scanner.more()) values.push(scanner.number());
  return values;
};

describe("NumberScanner", () => {
  it("lit les nombres séparés par des espaces, des virgules ou rien", () => {
    expect(numbers(" 1,2  -3.5e2\n.5.25-1 +4E-1 ")).toEqual([1, 2, -350, 0.5, 0.25, -1, 0.4]);
  });

  it("indique si un nombre suit", () => {
    const scanner = new NumberScanner(" , -1 L", "Liste");
    expect(scanner.hasNumber()).toBe(true);
    scanner.number();
    expect(scanner.hasNumber()).toBe(false);
  });

  it("lit les drapeaux d'arc collés", () => {
    const scanner = new NumberScanner("01 1", "Liste");
    expect([scanner.flag(), scanner.flag(), scanner.flag()]).toEqual([false, true, true]);
  });

  it.each([
    ["x", () => new NumberScanner("x", "Liste").number()],
    ["1e999", () => new NumberScanner("1e999", "Liste").number()],
    ["drapeau 2", () => new NumberScanner("2", "Liste").flag()],
  ])("refuse %s (INVALID_SVG), avec la position", (_label, read) => {
    expect(read).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_SVG, details: { offset: 0 } }),
    );
  });
});
