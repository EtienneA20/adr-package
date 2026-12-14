import { describe, expect, it } from "vitest";

import { ELengthUnit } from "../../units";
import { formatLength } from "./format-length";

describe("formatLength", () => {
  it("convertit, arrondit et écrit l'unité avec le séparateur demandé", () => {
    expect(formatLength(12.5, ELengthUnit.MILLIMETER, ",")).toBe("12,5 mm");
    expect(formatLength(25.4, ELengthUnit.INCH, ".")).toBe("1 in");
    expect(formatLength(-0.001, ELengthUnit.MILLIMETER, ",")).toBe("0 mm");
  });
});
