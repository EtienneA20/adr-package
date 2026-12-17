import { describe, expect, it } from "vitest";

import { DxfHandles, DxfWriter, formatDxfNumber } from "./dxf-writer";

describe("formatDxfNumber", () => {
  it("écrit au plus les décimales demandées, sans zéro final ni « -0 »", () => {
    expect(formatDxfNumber(1.5, 6)).toBe("1.5");
    expect(formatDxfNumber(2, 6)).toBe("2");
    expect(formatDxfNumber(1 / 3, 3)).toBe("0.333");
    expect(formatDxfNumber(-0.0000001, 6)).toBe("0");
    expect(formatDxfNumber(120, 0)).toBe("120");
    expect(formatDxfNumber(0.000_000_5, 15)).toBe("0.0000005");
  });
});

describe("DxfWriter", () => {
  it("écrit les paires code / valeur, les réels et les points du plan", () => {
    const text = new DxfWriter(2)
      .pairs([0, "LINE"], [8, "A"])
      .real(40, 1.256)
      .point(10, { x: 1, y: -2 })
      .text();
    expect(text).toBe("0\nLINE\n8\nA\n40\n1.26\n10\n1\n20\n-2\n30\n0\n");
  });
});

describe("DxfHandles", () => {
  it("distribue des handles hexadécimaux et donne le premier libre", () => {
    const handles = new DxfHandles();
    const created = Array.from({ length: 10 }, () => handles.create());
    expect(created.at(-1)).toBe("A");
    expect(handles.seed()).toBe("B");
  });
});
