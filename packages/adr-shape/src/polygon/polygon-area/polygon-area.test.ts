import { describe, expect, it } from "vitest";

import { vec2 } from "../../vector";
import { polygonArea } from "./polygon-area";

describe("polygonArea", () => {
  it("donne l'aire signée selon le sens de parcours", () => {
    const square = [vec2(0, 0), vec2(4, 0), vec2(4, 4), vec2(0, 4)];
    expect(polygonArea(square)).toBe(16);
    expect(polygonArea([...square].reverse())).toBe(-16);
    expect(polygonArea([])).toBe(0);
  });
});
