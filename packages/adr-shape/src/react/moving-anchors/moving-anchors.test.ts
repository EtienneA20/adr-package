import { describe, expect, it } from "vitest";

import { EHandleSide } from "../../edit";
import { ESelectionKind } from "../../selection";
import { twoPartDocument } from "../../test-utils";
import { movingAnchors } from "./moving-anchors";

const document = twoPartDocument();

describe("movingAnchors", () => {
  it("liste les ancres d'une pièce, trous compris", () => {
    const anchors = movingAnchors(document, [{ kind: ESelectionKind.PART, partId: "a" }]);
    expect(anchors.map(({ anchorId }) => anchorId)).toEqual([
      "o0",
      "o1",
      "o2",
      "o3",
      "h0",
      "h1",
      "h2",
      "h3",
    ]);
  });

  it("prend l'ancre d'une ancre ou d'une poignée, et les deux bouts d'un segment", () => {
    const anchors = movingAnchors(document, [
      { kind: ESelectionKind.ANCHOR, partId: "a", anchorId: "o1" },
      { kind: ESelectionKind.HANDLE, partId: "b", anchorId: "p0", side: EHandleSide.IN },
      { kind: ESelectionKind.SEGMENT, partId: "a", anchorId: "o3" },
    ]);
    expect(anchors).toEqual([
      { partId: "a", anchorId: "o1" },
      { partId: "b", anchorId: "p0" },
      { partId: "a", anchorId: "o3" },
      { partId: "a", anchorId: "o0" },
    ]);
  });

  it("ignore les éléments disparus", () => {
    expect(
      movingAnchors(document, [
        { kind: ESelectionKind.PART, partId: "z" },
        { kind: ESelectionKind.SEGMENT, partId: "a", anchorId: "z" },
      ]),
    ).toEqual([]);
  });
});
