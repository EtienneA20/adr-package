import { describe, expect, it } from "vitest";

import { findPart } from "../../document";
import { EShapeErrorCode } from "../../errors";
import { twoPartDocument } from "../../test-utils";
import { assertIndex, updateAnchorPath, updatePart, withParts } from "./part-update";

describe("part-update", () => {
  const document = twoPartDocument();

  it("withParts garde les réglages et revalide les pièces", () => {
    const next = withParts(document, [findPart(document, "a")]);
    expect(next.metadata).toBe(document.metadata);
    expect(next.parts).toHaveLength(1);
    expect(() => withParts(document, [findPart(document, "b")])).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_PLACEMENT }),
    );
  });

  it("updatePart renvoie la pièce d'origine et partage les autres", () => {
    const { document: next, previous } = updatePart(document, "a", (part) => ({
      ...part,
      name: "Base",
    }));
    expect(previous).toBe(findPart(document, "a"));
    expect(findPart(next, "b")).toBe(findPart(document, "b"));
  });

  it("updateAnchorPath ne modifie que le tracé de l'ancre", () => {
    const { contour } = findPart(document, "a");
    const next = updateAnchorPath(contour, "h2", (path) => ({ ...path }));
    expect(next.outer).toBe(contour.outer);
    expect(next.holes[0]).not.toBe(contour.holes[0]);
    expect(() => updateAnchorPath(contour, "x", (path) => path)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.ANCHOR_NOT_FOUND }),
    );
  });

  it("assertIndex accepte les entiers de 0 au maximum inclus", () => {
    expect(() => {
      assertIndex(0, 2);
      assertIndex(2, 2);
    }).not.toThrow();
    for (const index of [-1, 3, 1.5, Number.NaN]) {
      expect(() => {
        assertIndex(index, 2);
      }).toThrow(expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }));
    }
  });
});
