import { describe, expect, it } from "vitest";

import { pathLabel } from "./path-label";

describe("pathLabel", () => {
  it("désigne l'extérieur puis les trous numérotés depuis 1", () => {
    expect(pathLabel(0)).toBe("L'extérieur");
    expect(pathLabel(2)).toBe("Le trou n° 2");
  });
});
