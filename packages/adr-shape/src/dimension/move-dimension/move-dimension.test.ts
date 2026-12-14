import { describe, expect, it } from "vitest";

import { applyCommand, EShapeCommandType } from "../../command";
import {
  createDocument,
  type Dimension,
  EDimensionDrive,
  EDimensionKind,
  findPart,
  type IDistanceDimension,
  type IShapeDocument,
  resolvePlacements,
} from "../../document";
import { EAxis } from "../../edit";
import { EShapeErrorCode } from "../../errors";
import { dimensionDocument } from "../../test-utils";
import { findDimension } from "../find-dimension";
import { measureDimension } from "../measure-dimension";
import { moveDimension } from "./move-dimension";

const document = dimensionDocument();

/**
 * Commande `MOVE` d'une cote.
 *
 * @param target - Document.
 * @param dimension - Cote.
 * @param value - Valeur visée.
 * @returns La commande.
 */
function move(target: IShapeDocument, dimension: Dimension, value: number) {
  return moveDimension(target, dimension, value, resolvePlacements(target));
}

/**
 * Distance pilotante de `a/o0` vers une position de `b`.
 *
 * @param to - Ancre et paramètre sur `b`.
 * @param axis - Axe de projection.
 * @returns La cote.
 */
function distance(to: { anchorId: string; t: number }, axis?: EAxis): IDistanceDimension {
  return {
    id: "m",
    kind: EDimensionKind.DISTANCE,
    from: { partId: "a", location: { anchorId: "o0", t: 0 } },
    to: { partId: "b", location: to },
    ...(axis && { axis }),
    offset: 0,
    drive: EDimensionDrive.MOVE,
  };
}

describe("moveDimension", () => {
  it("déplace l'ancre de to le long de l'axe ou de la droite from → to", () => {
    for (const axis of [EAxis.X, EAxis.Y, undefined]) {
      const dimension = distance({ anchorId: "p2", t: 0 }, axis);
      const next = applyCommand(document, move(document, dimension, 30)).document;
      expect(measureDimension(next, dimension)).toBeCloseTo(30, 9);
    }
  });

  it("traverse la rotation de la pièce déplacée", () => {
    const b = findPart(document, "b");
    const rotated = createDocument({
      ...document,
      parts: document.parts.map((part) =>
        part === b && b.placement.kind === "anchored"
          ? { ...b, placement: { ...b.placement, rotation: Math.PI / 3, mirrored: true } }
          : part,
      ),
    });
    const dimension = distance({ anchorId: "p2", t: 0 });
    const next = applyCommand(rotated, move(rotated, dimension, 12)).document;
    expect(measureDimension(next, dimension)).toBeCloseTo(12, 9);
  });

  it("raccourcit vers la gauche ou le bas quand to précède from", () => {
    const reversed: Dimension = {
      id: "r",
      kind: EDimensionKind.DISTANCE,
      from: { partId: "b", location: { anchorId: "p2", t: 0 } },
      to: { partId: "b", location: { anchorId: "p0", t: 0 } },
      offset: 0,
      drive: EDimensionDrive.MOVE,
    };
    for (const axis of [EAxis.X, EAxis.Y]) {
      const command = move(document, { ...reversed, axis }, 2);
      expect(command).toEqual(
        expect.objectContaining({
          type: "move-anchor",
          anchorId: "p0",
          position: axis === EAxis.X ? { x: 3, y: 0 } : { x: 0, y: 3 },
        }),
      );
    }
  });

  it("translate une pièce libre distincte de celle de from", () => {
    const command = move(document, findDimension(document, "jeu"), 80);
    expect(command).toMatchObject({
      type: "set-placement",
      partId: "c",
      placement: { position: { x: 105, y: 0 } },
    });
  });

  it("refuse une cote qui n'est pas une distance, des points confondus ou un point hors ancre", () => {
    expect(() => move(document, findDimension(document, "largeur"), 5)).toThrow(
      expect.objectContaining({
        message: "La cote « largeur » n'est pas pilotable : seule une distance déplace un point.",
      }),
    );
    const confounded: Dimension = {
      ...distance({ anchorId: "p0", t: 0 }),
      from: { partId: "a", namedPoint: "fin" },
    };
    expect(() => move(document, confounded, 5)).toThrow(
      expect.objectContaining({
        message: "La cote « m » n'est pas pilotable : ses deux points sont confondus.",
      }),
    );
    expect(() => move(document, distance({ anchorId: "p1", t: 0.5 }), 5)).toThrow(
      expect.objectContaining({
        code: EShapeErrorCode.NOT_DRIVABLE,
        message: "La cote « m » n'est pas pilotable : son point déplacé n'est pas une ancre.",
      }),
    );
  });

  it("refuse de déplacer une pièce verrouillée", () => {
    const c = findPart(document, "c");
    const locked = createDocument({
      ...document,
      parts: document.parts.map((part) => (part === c ? { ...c, locked: true } : part)),
    });
    expect(() => move(locked, findDimension(locked, "jeu"), 5)).toThrow(
      expect.objectContaining({
        message: "La cote « jeu » n'est pas pilotable : la pièce « Rondelle » est verrouillée.",
      }),
    );
  });

  it("refuse de déplacer une ancre verrouillée", () => {
    const locked = applyCommand(document, {
      type: EShapeCommandType.SET_ANCHOR_LOCKED,
      partId: "b",
      anchorId: "p2",
      locked: true,
    }).document;
    expect(() => move(locked, distance({ anchorId: "p2", t: 0 }), 30)).toThrow(
      expect.objectContaining({
        code: EShapeErrorCode.NOT_DRIVABLE,
        message: "La cote « m » n'est pas pilotable : son ancre déplacée est verrouillée.",
      }),
    );
  });
});
