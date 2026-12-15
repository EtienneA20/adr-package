import { describe, expect, it } from "vitest";

import { type Dimension, EDimensionDrive, EDimensionKind } from "../../document";
import { EAxis } from "../../edit";
import { EShapeErrorCode } from "../../errors";
import { dimensionDocument } from "../../test-utils";
import { findDimension } from "../find-dimension";
import { measureDimension } from "./measure-dimension";

const document = dimensionDocument();
const base = { id: "t", offset: 0, drive: EDimensionDrive.NONE };

/**
 * Valeur d'une cote du document de test.
 *
 * @param id - Identifiant de la cote.
 * @returns La valeur.
 */
function valueOf(id: string): number {
  return measureDimension(document, findDimension(document, id));
}

describe("measureDimension", () => {
  it("mesure une distance directe ou projetée, entre une ou deux pièces placées", () => {
    expect(valueOf("longueur")).toBeCloseTo(10, 12);
    expect(valueOf("écart")).toBeCloseTo(15, 12);
    expect(valueOf("jeu")).toBeCloseTo(75, 12);
    const vertical: Dimension = {
      ...(findDimension(document, "écart") as Dimension & { kind: "distance" }),
      axis: EAxis.Y,
    };
    expect(measureDimension(document, vertical)).toBeCloseTo(5, 12);
  });

  it("mesure une plage le long du contour, une largeur, une hauteur et un rayon d'arc", () => {
    // Segments droits sans poignées : t = 0,25 tombe à 1,5625 mm de o0.
    expect(valueOf("bord")).toBeCloseTo(23.4375, 6);
    expect(valueOf("largeur")).toBeCloseTo(10, 12);
    const height: Dimension = { ...base, kind: EDimensionKind.EXTENT, partId: "b", axis: EAxis.Y };
    expect(measureDimension(document, height)).toBeCloseTo(5, 12);
    expect(valueOf("rayon")).toBe(5);
  });

  it("renvoie un rayon infini sur une portion droite", () => {
    const straight: Dimension = {
      ...base,
      kind: EDimensionKind.RADIUS,
      at: { partId: "a", namedPoint: "milieu" },
    };
    expect(measureDimension(document, straight)).toBe(Infinity);
  });

  it("lève une erreur pour une cible absente", () => {
    const cases: readonly (readonly [Dimension, string])[] = [
      [
        { ...base, kind: EDimensionKind.EXTENT, partId: "z", axis: EAxis.X },
        EShapeErrorCode.PART_NOT_FOUND,
      ],
      [
        { ...base, kind: EDimensionKind.EDGE_LENGTH, partId: "a", edgeRange: "aucune" },
        EShapeErrorCode.INVALID_ARGUMENT,
      ],
      [
        { ...base, kind: EDimensionKind.RADIUS, at: { partId: "a", namedPoint: "perdu" } },
        EShapeErrorCode.NAMED_POINT_NOT_FOUND,
      ],
    ];
    for (const [dimension, code] of cases) {
      expect(() => measureDimension(document, dimension)).toThrow(
        expect.objectContaining({ code }),
      );
    }
  });
});
