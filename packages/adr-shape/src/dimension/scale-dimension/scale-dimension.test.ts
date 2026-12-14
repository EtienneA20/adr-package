import { describe, expect, it } from "vitest";

import { applyCommand, EShapeCommandType } from "../../command";
import {
  createDocument,
  type Dimension,
  EDimensionDrive,
  EDimensionKind,
  findPart,
  type IShapeDocument,
  resolvePlacements,
} from "../../document";
import { EShapeErrorCode } from "../../errors";
import { pathBounds } from "../../measure";
import { dimensionDocument } from "../../test-utils";
import { findDimension } from "../find-dimension";
import { scaleDimension } from "./scale-dimension";

/**
 * Commande `SCALE` d'une cote du document.
 *
 * @param document - Document.
 * @param dimension - Cote.
 * @param value - Valeur visée.
 * @returns La commande.
 */
function scale(document: IShapeDocument, dimension: Dimension, value: number) {
  return scaleDimension(document, dimension, value, resolvePlacements(document));
}

const document = dimensionDocument();

describe("scaleDimension", () => {
  it("met la pièce à l'échelle autour de from, du début de la plage ou du coin de la boîte", () => {
    const length = scale(document, findDimension(document, "longueur"), 20);
    expect(length.contour.outer.anchors[0]?.position).toEqual({ x: 0, y: 0 });
    expect(length.contour.outer.anchors[2]?.position).toEqual({ x: 20, y: 20 });
    const edge = scale(document, findDimension(document, "bord"), 23.4375 * 2);
    expect(edge.contour.outer.anchors[0]?.position.x).toBeCloseTo(-1.5625, 9);
    const width = scale(document, findDimension(document, "largeur"), 5);
    const bounds = pathBounds(width.contour.outer);
    expect([bounds.minX, bounds.minY, bounds.maxX, bounds.maxY]).toEqual([0, 0, 5, 5]);
    expect(width.partId).toBe("a");
  });

  it("refuse une distance entre deux pièces", () => {
    expect(() => scale(document, findDimension(document, "écart"), 5)).toThrow(
      expect.objectContaining({
        code: EShapeErrorCode.NOT_DRIVABLE,
        message:
          "La cote « écart » n'est pas pilotable : une mise à l'échelle ne vise qu'une pièce.",
      }),
    );
  });

  it("refuse une pièce verrouillée et une cote de valeur nulle", () => {
    const a = findPart(document, "a");
    const locked = createDocument({
      ...document,
      parts: document.parts.map((part) => (part === a ? { ...a, locked: true } : part)),
    });
    expect(() => scale(locked, findDimension(locked, "largeur"), 5)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.NOT_DRIVABLE }),
    );
    const zero: Dimension = {
      id: "z",
      kind: EDimensionKind.DISTANCE,
      from: { partId: "a", namedPoint: "début" },
      to: { partId: "a", location: { anchorId: "o0", t: 0 } },
      offset: 0,
      drive: EDimensionDrive.SCALE,
    };
    expect(() => scale(document, zero, 5)).toThrow(
      expect.objectContaining({
        message: "La cote « z » n'est pas pilotable : sa valeur actuelle est nulle.",
      }),
    );
  });

  it("produit une commande applicable dont l'inverse rétablit le contour", () => {
    const command = scale(document, findDimension(document, "largeur"), 30);
    const { document: next, inverse } = applyCommand(document, command);
    expect(applyCommand(next, inverse).document.parts).toEqual(document.parts);
  });

  it("refuse une pièce dont une ancre est verrouillée", () => {
    const locked = applyCommand(document, {
      type: EShapeCommandType.SET_ANCHOR_LOCKED,
      partId: "a",
      anchorId: "o2",
      locked: true,
    }).document;
    expect(() => scale(locked, findDimension(locked, "largeur"), 5)).toThrow(
      expect.objectContaining({
        code: EShapeErrorCode.NOT_DRIVABLE,
        message: expect.stringContaining("a des ancres verrouillées") as string,
      }),
    );
  });
});
