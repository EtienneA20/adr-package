import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { dimensionDocument } from "../../test-utils";
import { findDimension } from "./find-dimension";

describe("findDimension", () => {
  it("renvoie la cote qui porte l'identifiant", () => {
    expect(findDimension(dimensionDocument(), "largeur").kind).toBe("extent");
  });

  it("lève DIMENSION_NOT_FOUND pour un identifiant inconnu", () => {
    expect(() => findDimension(dimensionDocument(), "z")).toThrow(
      expect.objectContaining({
        code: EShapeErrorCode.DIMENSION_NOT_FOUND,
        details: { dimensionId: "z" },
      }),
    );
  });
});
