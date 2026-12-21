import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { applyCommand } from "../../command";
import { createDocument, EDimensionDrive, type IShapeDocument } from "../../document";
import { EShapeErrorCode } from "../../errors";
import { dimensionDocument } from "../../test-utils";
import { findDimension } from "../find-dimension";
import { measureDimension } from "../measure-dimension";
import { dimensionCommand } from "./dimension-command";

/**
 * Applique la commande d'une cote et mesure la cote dans le document obtenu.
 *
 * @param document - Document.
 * @param id - Identifiant de la cote.
 * @param value - Valeur saisie.
 * @returns La valeur mesurée après la commande.
 */
function drive(document: IShapeDocument, id: string, value: number): number {
  const next = applyCommand(document, dimensionCommand(document, id, value)).document;
  return measureDimension(next, findDimension(next, id));
}

describe("dimensionCommand", () => {
  it("donne leur valeur aux cotes SCALE et MOVE", () => {
    const document = dimensionDocument();
    expect(drive(document, "longueur", 20)).toBeCloseTo(20, 9);
    expect(drive(document, "bord", 40)).toBeCloseTo(40, 6);
    expect(drive(document, "largeur", 25)).toBeCloseTo(25, 9);
    expect(drive(document, "écart", 18)).toBeCloseTo(18, 9);
    expect(drive(document, "jeu", 50)).toBeCloseTo(50, 9);
  });

  it("choisit la commande selon le pilotage et la pièce déplacée", () => {
    const document = dimensionDocument();
    expect(dimensionCommand(document, "largeur", 25).type).toBe("set-contour");
    expect(dimensionCommand(document, "écart", 18).type).toBe("move-anchor");
    expect(dimensionCommand(document, "jeu", 50)).toMatchObject({
      type: "set-placement",
      partId: "c",
      placement: { position: { x: 75, y: 0 } },
    });
  });

  it("atteint toute valeur positive (propriété)", async () => {
    const document = dimensionDocument();
    await fc.assert(
      fc.property(
        fc.constantFrom("longueur", "largeur", "écart", "jeu"),
        fc.double({ min: 1, max: 500, noNaN: true }),
        (id, value) => {
          expect(drive(document, id, value)).toBeCloseTo(value, 6);
        },
      ),
    );
  });

  it("lève INVALID_ARGUMENT pour une valeur nulle, négative ou non finie", () => {
    for (const value of [0, -3, Number.NaN, Infinity]) {
      expect(() => dimensionCommand(dimensionDocument(), "longueur", value)).toThrow(
        expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
      );
    }
  });

  it("lève DIMENSION_NOT_FOUND pour une cote inconnue", () => {
    expect(() => dimensionCommand(dimensionDocument(), "z", 5)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.DIMENSION_NOT_FOUND }),
    );
  });

  it("lève NOT_DRIVABLE pour une cote de lecture", () => {
    expect(() => dimensionCommand(dimensionDocument(), "rayon", 8)).toThrow(
      expect.objectContaining({
        code: EShapeErrorCode.NOT_DRIVABLE,
        message: "La cote « rayon » n'est pas pilotable : cote de lecture.",
      }),
    );
  });

  it("refuse un rayon pilotant, quel que soit le pilotage", () => {
    const document = dimensionDocument();
    for (const drive of [EDimensionDrive.SCALE, EDimensionDrive.MOVE]) {
      const dimensions = document.dimensions.map((dimension) =>
        dimension.id === "rayon" ? { ...dimension, drive } : dimension,
      );
      const radius = createDocument({ ...document, dimensions });
      expect(() => dimensionCommand(radius, "rayon", 8)).toThrow(
        expect.objectContaining({ code: EShapeErrorCode.NOT_DRIVABLE }),
      );
    }
  });
});
