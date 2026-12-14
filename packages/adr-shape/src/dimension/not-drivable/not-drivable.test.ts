import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { dimensionDocument } from "../../test-utils";
import { notDrivable } from "./not-drivable";

describe("notDrivable", () => {
  it("crée une erreur NOT_DRIVABLE qui nomme la cote et la raison", () => {
    const [dimension] = dimensionDocument().dimensions;
    const error = notDrivable(dimension!, "cote de lecture");
    expect(error.code).toBe(EShapeErrorCode.NOT_DRIVABLE);
    expect(error.message).toBe("La cote « longueur » n'est pas pilotable : cote de lecture.");
    expect(error.details).toEqual({ dimensionId: "longueur" });
  });
});
