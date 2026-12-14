import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../shape-error-code";
import { ShapeError } from "./shape-error";

describe("ShapeError", () => {
  it("porte le code, le message et les détails", () => {
    const error = new ShapeError(EShapeErrorCode.ANCHOR_NOT_FOUND, "Ancre introuvable.", {
      anchorId: "a1",
    });

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe("ShapeError");
    expect(error.code).toBe("anchor-not-found");
    expect(error.message).toBe("Ancre introuvable.");
    expect(error.details).toEqual({ anchorId: "a1" });
  });

  it("a des détails vides par défaut", () => {
    expect(new ShapeError(EShapeErrorCode.INVALID_ARGUMENT, "x").details).toEqual({});
  });
});
