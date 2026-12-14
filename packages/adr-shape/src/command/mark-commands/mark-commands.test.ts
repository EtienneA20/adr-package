import { describe, expect, it } from "vitest";

import { findPart } from "../../document";
import { EShapeErrorCode } from "../../errors";
import { twoPartDocument } from "../../test-utils";
import { applyCommand } from "../apply-command";
import { EShapeCommandType } from "../command-type";

describe("commandes des repères", () => {
  const document = twoPartDocument();
  const restore = { type: EShapeCommandType.RESTORE_PART, part: findPart(document, "a") };

  it("ajoute un point nommé à la fin, l'inverse restaure la pièce", () => {
    const point = { name: "coin", location: { anchorId: "o2", t: 0 } };
    const { document: next, inverse } = applyCommand(document, {
      type: EShapeCommandType.SET_NAMED_POINT,
      partId: "a",
      point,
    });
    expect(findPart(next, "a").namedPoints.at(-1)).toEqual(point);
    expect(inverse).toEqual(restore);
    expect(applyCommand(next, inverse).document).toEqual(document);
  });

  it("remplace sur place le point nommé de même nom", () => {
    const point = { name: "début", location: { anchorId: "o3", t: 0 } };
    const { document: next } = applyCommand(document, {
      type: EShapeCommandType.SET_NAMED_POINT,
      partId: "a",
      point,
    });
    const names = findPart(next, "a").namedPoints.map(({ name }) => name);
    expect(names).toEqual(["début", "fin", "milieu"]);
    expect(findPart(next, "a").namedPoints[0]).toEqual(point);
  });

  it("retire un point nommé, l'inverse restaure la pièce", () => {
    const { document: next, inverse } = applyCommand(document, {
      type: EShapeCommandType.REMOVE_NAMED_POINT,
      partId: "a",
      name: "milieu",
    });
    expect(findPart(next, "a").namedPoints.map(({ name }) => name)).toEqual(["début", "fin"]);
    expect(inverse).toEqual(restore);
    expect(applyCommand(next, inverse).document).toEqual(document);
  });

  it("lève NAMED_POINT_NOT_FOUND pour un point nommé absent", () => {
    expect(() =>
      applyCommand(document, {
        type: EShapeCommandType.REMOVE_NAMED_POINT,
        partId: "a",
        name: "inconnu",
      }),
    ).toThrow(
      expect.objectContaining({
        code: EShapeErrorCode.NAMED_POINT_NOT_FOUND,
        details: { partId: "a", name: "inconnu" },
      }),
    );
  });

  it("refuse de retirer un point nommé qui sert d'ancrage (NAMED_POINT_NOT_FOUND)", () => {
    expect(() =>
      applyCommand(document, {
        type: EShapeCommandType.REMOVE_NAMED_POINT,
        partId: "a",
        name: "fin",
      }),
    ).toThrow(expect.objectContaining({ code: EShapeErrorCode.NAMED_POINT_NOT_FOUND }));
  });

  it("ajoute ou remplace une plage de bord, l'inverse restaure la pièce", () => {
    const added = { name: "dos", start: { anchorId: "o2", t: 0 }, end: { anchorId: "o3", t: 1 } };
    const first = applyCommand(document, {
      type: EShapeCommandType.SET_EDGE_RANGE,
      partId: "a",
      range: added,
    });
    expect(findPart(first.document, "a").edgeRanges.map(({ name }) => name)).toEqual([
      "bord",
      "dos",
    ]);
    expect(first.inverse).toEqual(restore);
    const replaced = { ...added, name: "bord" };
    const second = applyCommand(first.document, {
      type: EShapeCommandType.SET_EDGE_RANGE,
      partId: "a",
      range: replaced,
    });
    expect(findPart(second.document, "a").edgeRanges).toEqual([replaced, added]);
    expect(applyCommand(first.document, first.inverse).document).toEqual(document);
  });

  it("retire une plage de bord, l'inverse restaure la pièce", () => {
    const { document: next, inverse } = applyCommand(document, {
      type: EShapeCommandType.REMOVE_EDGE_RANGE,
      partId: "a",
      name: "bord",
    });
    expect(findPart(next, "a").edgeRanges).toEqual([]);
    expect(applyCommand(next, inverse).document).toEqual(document);
  });

  it("lève INVALID_ARGUMENT pour une plage de bord absente", () => {
    expect(() =>
      applyCommand(document, {
        type: EShapeCommandType.REMOVE_EDGE_RANGE,
        partId: "a",
        name: "inconnue",
      }),
    ).toThrow(expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }));
  });
});
