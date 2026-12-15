import { describe, expect, it } from "vitest";

import {
  EDimensionDrive,
  EDimensionKind,
  type Dimension,
  type IReferenceImage,
  type IShapeDocument,
} from "../../document";
import { EAxis } from "../../edit";
import { EShapeErrorCode } from "../../errors";
import { twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { applyCommand } from "../apply-command";
import { EShapeCommandType } from "../command-type";

const extent = (id: string, offset = 5, partId = "a"): Dimension => ({
  id,
  kind: EDimensionKind.EXTENT,
  partId,
  axis: EAxis.X,
  offset,
  drive: EDimensionDrive.NONE,
});

const reference = (id: string, opacity = 0.5): IReferenceImage => ({
  id,
  name: "Photo",
  source: "photo.jpg",
  width: 400,
  height: 300,
  position: vec2(0, 0),
  rotation: 0,
  scale: 0.1,
  opacity,
  visible: true,
  locked: false,
});

const ids = (items: readonly { readonly id: string }[]) => items.map(({ id }) => id);

describe("commandes des cotes", () => {
  const base: IShapeDocument = { ...twoPartDocument(), dimensions: [extent("d1"), extent("d2")] };

  it("ajoute une cote à la fin, ou à une place donnée ; l'inverse la retire", () => {
    const added = applyCommand(base, {
      type: EShapeCommandType.SET_DIMENSION,
      dimension: extent("d3"),
    });
    expect(ids(added.document.dimensions)).toEqual(["d1", "d2", "d3"]);
    expect(added.inverse).toEqual({ type: EShapeCommandType.REMOVE_DIMENSION, dimensionId: "d3" });
    expect(applyCommand(added.document, added.inverse).document).toEqual(base);
    const first = applyCommand(base, {
      type: EShapeCommandType.SET_DIMENSION,
      dimension: extent("d0"),
      index: 0,
    });
    expect(ids(first.document.dimensions)).toEqual(["d0", "d1", "d2"]);
  });

  it("remplace une cote à sa place ; l'inverse rétablit la précédente", () => {
    const { document, inverse } = applyCommand(base, {
      type: EShapeCommandType.SET_DIMENSION,
      dimension: extent("d1", 12),
      index: 1,
    });
    expect(document.dimensions).toEqual([extent("d1", 12), extent("d2")]);
    expect(inverse).toEqual({ type: EShapeCommandType.SET_DIMENSION, dimension: extent("d1") });
    expect(applyCommand(document, inverse).document).toEqual(base);
  });

  it("refuse une cote sur une pièce absente (PART_NOT_FOUND) ou un index invalide", () => {
    expect(() =>
      applyCommand(base, {
        type: EShapeCommandType.SET_DIMENSION,
        dimension: extent("d3", 5, "z"),
      }),
    ).toThrow(expect.objectContaining({ code: EShapeErrorCode.PART_NOT_FOUND }));
    expect(() =>
      applyCommand(base, {
        type: EShapeCommandType.SET_DIMENSION,
        dimension: extent("d3"),
        index: 9,
      }),
    ).toThrow(expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }));
  });

  it("supprime une cote ; l'inverse la remet à sa place", () => {
    const { document, inverse } = applyCommand(base, {
      type: EShapeCommandType.REMOVE_DIMENSION,
      dimensionId: "d1",
    });
    expect(ids(document.dimensions)).toEqual(["d2"]);
    expect(inverse).toEqual({
      type: EShapeCommandType.SET_DIMENSION,
      dimension: extent("d1"),
      index: 0,
    });
    expect(applyCommand(document, inverse).document).toEqual(base);
  });

  it("lève DIMENSION_NOT_FOUND pour une cote absente", () => {
    expect(() =>
      applyCommand(base, { type: EShapeCommandType.REMOVE_DIMENSION, dimensionId: "zz" }),
    ).toThrow(expect.objectContaining({ code: EShapeErrorCode.DIMENSION_NOT_FOUND }));
  });
});

describe("commandes des calques de référence", () => {
  const base: IShapeDocument = { ...twoPartDocument(), references: [reference("r1")] };

  it("ajoute, remplace et supprime un calque, chaque inverse rétablissant le document", () => {
    const added = applyCommand(base, {
      type: EShapeCommandType.SET_REFERENCE,
      reference: reference("r0"),
      index: 0,
    });
    expect(ids(added.document.references)).toEqual(["r0", "r1"]);
    expect(added.inverse).toEqual({ type: EShapeCommandType.REMOVE_REFERENCE, referenceId: "r0" });
    const replaced = applyCommand(base, {
      type: EShapeCommandType.SET_REFERENCE,
      reference: reference("r1", 1),
    });
    expect(replaced.document.references).toEqual([reference("r1", 1)]);
    expect(applyCommand(replaced.document, replaced.inverse).document).toEqual(base);
    const removed = applyCommand(base, {
      type: EShapeCommandType.REMOVE_REFERENCE,
      referenceId: "r1",
    });
    expect(removed.document.references).toEqual([]);
    expect(applyCommand(removed.document, removed.inverse).document).toEqual(base);
  });

  it("refuse un calque d'échelle nulle, de taille négative ou d'opacité hors de [0, 1]", () => {
    for (const invalid of [{ scale: 0 }, { width: -4 }, { opacity: 2 }, { opacity: Number.NaN }]) {
      expect(() =>
        applyCommand(base, {
          type: EShapeCommandType.SET_REFERENCE,
          reference: { ...reference("r2"), ...invalid },
        }),
      ).toThrow(expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }));
    }
  });

  it("lève REFERENCE_NOT_FOUND pour un calque absent", () => {
    expect(() =>
      applyCommand(base, { type: EShapeCommandType.REMOVE_REFERENCE, referenceId: "zz" }),
    ).toThrow(expect.objectContaining({ code: EShapeErrorCode.REFERENCE_NOT_FOUND }));
  });
});
