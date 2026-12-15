import { describe, expect, it } from "vitest";

import { createDocument } from "../../document";
import { dimensionDocument } from "../../test-utils";
import { ESelectionKind } from "../selection-kind";
import { selectInRect } from "./select-in-rect";

const document = dimensionDocument();

describe("selectInRect", () => {
  it("sélectionne les ancres dans le rectangle, bords compris, dans l'ordre du document", () => {
    expect(selectInRect(document, { minX: 19, minY: -1, maxX: 30, maxY: 1 })).toEqual([
      { kind: ESelectionKind.ANCHOR, partId: "a", anchorId: "o0" },
      { kind: ESelectionKind.ANCHOR, partId: "a", anchorId: "o1" },
      { kind: ESelectionKind.ANCHOR, partId: "b", anchorId: "p0" },
    ]);
    const hole = selectInRect(document, { minX: 23, minY: 3, maxX: 27, maxY: 7 });
    expect(hole.map((item) => (item.kind === "anchor" ? item.anchorId : ""))).toEqual([
      "h0",
      "h1",
      "h2",
      "h3",
    ]);
  });

  it("sélectionne les pièces entièrement dans le rectangle", () => {
    const rect = { minX: 19, minY: -1, maxX: 36, maxY: 11 };
    expect(selectInRect(document, rect, ESelectionKind.PART)).toEqual([
      { kind: ESelectionKind.PART, partId: "a" },
      { kind: ESelectionKind.PART, partId: "b" },
    ]);
    const partial = { minX: 29, minY: -1, maxX: 36, maxY: 6 };
    expect(selectInRect(document, partial, ESelectionKind.PART)).toEqual([
      { kind: ESelectionKind.PART, partId: "b" },
    ]);
    const below = { minX: 19, minY: 1, maxX: 36, maxY: 11 };
    expect(selectInRect(document, below, ESelectionKind.PART)).toEqual([]);
  });

  it("ignore les pièces verrouillées", () => {
    const locked = createDocument({
      ...document,
      parts: document.parts.map((part) => ({ ...part, locked: true })),
    });
    expect(selectInRect(locked, { minX: -1e3, minY: -1e3, maxX: 1e3, maxY: 1e3 })).toEqual([]);
  });
});
