import { describe, expect, it } from "vitest";

import { createContour } from "../../create";
import {
  createPart,
  EDimensionDrive,
  EDimensionKind,
  EPlacementKind,
  findPart,
  freePlacement,
} from "../../document";
import { EAxis } from "../../edit";
import { EShapeErrorCode } from "../../errors";
import { square, twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { createExtrusion } from "../../volume";
import { applyCommand } from "../apply-command";
import { EShapeCommandType } from "../command-type";

const ids = (document: { readonly parts: readonly { readonly id: string }[] }) =>
  document.parts.map(({ id }) => id);

describe("commandes des pièces", () => {
  const document = twoPartDocument();
  const extra = createPart(createContour(square("q", vec2(0, 0), 3)), { id: "c" });

  it("ajoute une pièce à la fin par défaut, l'inverse la retire", () => {
    const { document: next, inverse } = applyCommand(document, {
      type: EShapeCommandType.ADD_PART,
      part: extra,
    });
    expect(ids(next)).toEqual(["a", "b", "c"]);
    expect(inverse).toEqual({ type: EShapeCommandType.REMOVE_PART, partId: "c" });
    expect(applyCommand(next, inverse).document).toEqual(document);
  });

  it("ajoute une pièce à un index donné", () => {
    const { document: next } = applyCommand(document, {
      type: EShapeCommandType.ADD_PART,
      part: extra,
      index: 0,
    });
    expect(ids(next)).toEqual(["c", "a", "b"]);
  });

  it.each([-1, 3, 0.5])("refuse l'index d'ajout %d (INVALID_ARGUMENT)", (index) => {
    expect(() =>
      applyCommand(document, { type: EShapeCommandType.ADD_PART, part: extra, index }),
    ).toThrow(expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }));
  });

  it("refuse une pièce dont l'identifiant existe déjà (DUPLICATE_ID)", () => {
    const twin = { ...extra, id: "a" };
    expect(() => applyCommand(document, { type: EShapeCommandType.ADD_PART, part: twin })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.DUPLICATE_ID }),
    );
  });

  it("retire une pièce, l'inverse la remet à sa place", () => {
    const { document: next, inverse } = applyCommand(document, {
      type: EShapeCommandType.REMOVE_PART,
      partId: "b",
    });
    expect(ids(next)).toEqual(["a"]);
    expect(inverse).toEqual({
      type: EShapeCommandType.ADD_PART,
      part: findPart(document, "b"),
      index: 1,
    });
    expect(applyCommand(next, inverse).document).toEqual(document);
  });

  it("refuse de retirer une pièce ciblée par un ancrage (INVALID_PLACEMENT)", () => {
    expect(() =>
      applyCommand(document, { type: EShapeCommandType.REMOVE_PART, partId: "a" }),
    ).toThrow(expect.objectContaining({ code: EShapeErrorCode.INVALID_PLACEMENT }));
  });

  it("lève PART_NOT_FOUND pour une pièce absente", () => {
    expect(() =>
      applyCommand(document, { type: EShapeCommandType.REMOVE_PART, partId: "z" }),
    ).toThrow(expect.objectContaining({ code: EShapeErrorCode.PART_NOT_FOUND }));
  });

  it("déplace une pièce dans l'ordre, l'inverse la ramène", () => {
    const { document: next, inverse } = applyCommand(document, {
      type: EShapeCommandType.MOVE_PART_IN_ORDER,
      partId: "a",
      index: 1,
    });
    expect(ids(next)).toEqual(["b", "a"]);
    expect(inverse).toEqual({
      type: EShapeCommandType.MOVE_PART_IN_ORDER,
      partId: "a",
      index: 0,
    });
    expect(applyCommand(next, inverse).document).toEqual(document);
  });

  it("refuse un index de déplacement hors limites (INVALID_ARGUMENT)", () => {
    expect(() =>
      applyCommand(document, {
        type: EShapeCommandType.MOVE_PART_IN_ORDER,
        partId: "a",
        index: 2,
      }),
    ).toThrow(expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }));
  });

  it("renomme une pièce, l'inverse rétablit son nom", () => {
    const { document: next, inverse } = applyCommand(document, {
      type: EShapeCommandType.RENAME_PART,
      partId: "a",
      name: "Base",
    });
    expect(findPart(next, "a").name).toBe("Base");
    expect(findPart(next, "b")).toBe(findPart(document, "b"));
    expect(inverse).toEqual({ type: EShapeCommandType.RENAME_PART, partId: "a", name: "Socle" });
    expect(applyCommand(next, inverse).document).toEqual(document);
  });

  it("remplace les métadonnées d'une pièce, l'inverse les rétablit", () => {
    const { document: next, inverse } = applyCommand(document, {
      type: EShapeCommandType.SET_PART_METADATA,
      partId: "a",
      metadata: {},
    });
    expect(findPart(next, "a").metadata).toEqual({});
    expect(applyCommand(next, inverse).document).toEqual(document);
  });

  it("change le placement d'une pièce, l'inverse le rétablit", () => {
    const placement = freePlacement(vec2(1, 2), 0.5, true);
    const { document: next, inverse } = applyCommand(document, {
      type: EShapeCommandType.SET_PLACEMENT,
      partId: "b",
      placement,
    });
    expect(findPart(next, "b").placement).toEqual(placement);
    expect(applyCommand(next, inverse).document).toEqual(document);
  });

  it("refuse un placement qui crée un cycle (INVALID_PLACEMENT)", () => {
    expect(() =>
      applyCommand(document, {
        type: EShapeCommandType.SET_PLACEMENT,
        partId: "a",
        placement: {
          kind: EPlacementKind.ANCHORED,
          targetPartId: "b",
          targetPoint: "début",
          point: "début",
          rotation: 0,
          mirrored: false,
        },
      }),
    ).toThrow(expect.objectContaining({ code: EShapeErrorCode.INVALID_PLACEMENT }));
  });

  it("restaure un instantané de pièce, l'inverse restaure la précédente", () => {
    const snapshot = { ...findPart(document, "a"), name: "Autre" };
    const { document: next, inverse } = applyCommand(document, {
      type: EShapeCommandType.RESTORE_PART,
      part: snapshot,
    });
    expect(findPart(next, "a")).toBe(snapshot);
    expect(inverse).toEqual({
      type: EShapeCommandType.RESTORE_PART,
      part: findPart(document, "a"),
    });
    expect(applyCommand(next, inverse).document).toEqual(document);
  });

  it("refuse de restaurer une pièce absente (PART_NOT_FOUND)", () => {
    expect(() =>
      applyCommand(document, { type: EShapeCommandType.RESTORE_PART, part: extra }),
    ).toThrow(expect.objectContaining({ code: EShapeErrorCode.PART_NOT_FOUND }));
  });

  it("verrouille une pièce ; l'inverse rétablit l'état précédent", () => {
    const { document: next, inverse } = applyCommand(document, {
      type: EShapeCommandType.SET_PART_LOCKED,
      partId: "a",
      locked: true,
    });
    expect(findPart(next, "a").locked).toBe(true);
    expect(inverse).toEqual({
      type: EShapeCommandType.SET_PART_LOCKED,
      partId: "a",
      locked: false,
    });
    expect(applyCommand(next, inverse).document).toEqual(document);
  });

  it("donne puis retire un volume ; chaque inverse rétablit le document exact", () => {
    const volume = createExtrusion(4);
    const { document: next, inverse } = applyCommand(document, {
      type: EShapeCommandType.SET_PART_VOLUME,
      partId: "a",
      volume,
    });
    expect(findPart(next, "a").volume).toBe(volume);
    expect(inverse).toEqual({ type: EShapeCommandType.SET_PART_VOLUME, partId: "a" });
    const removed = applyCommand(next, inverse);
    expect(removed.document).toEqual(document);
    expect(findPart(removed.document, "a")).not.toHaveProperty("volume");
    expect(removed.inverse).toEqual({
      type: EShapeCommandType.SET_PART_VOLUME,
      partId: "a",
      volume,
    });
  });

  it("retire avec une pièce les cotes qui la visent ; l'inverse les remet à leur place", () => {
    const dimension = (id: string, partId: string) => ({
      id,
      kind: EDimensionKind.EXTENT,
      partId,
      axis: EAxis.X,
      offset: 1,
      drive: EDimensionDrive.NONE,
    });
    const withDimensions = {
      ...document,
      parts: [...document.parts, extra],
      dimensions: [dimension("d1", "c"), dimension("d2", "a"), dimension("d3", "c")],
    };
    const { document: next, inverse } = applyCommand(withDimensions, {
      type: EShapeCommandType.REMOVE_PART,
      partId: "c",
    });
    expect(next.dimensions.map(({ id }) => id)).toEqual(["d2"]);
    expect(inverse.type).toBe(EShapeCommandType.BATCH);
    expect(applyCommand(next, inverse).document).toEqual(withDimensions);
  });
});
