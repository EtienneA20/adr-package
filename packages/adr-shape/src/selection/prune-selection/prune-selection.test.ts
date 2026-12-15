import { describe, expect, it } from "vitest";

import { EHandleSide } from "../../edit";
import { twoPartDocument } from "../../test-utils";
import { ESelectionKind } from "../selection-kind";
import type { Selection } from "../selection-model";
import { pruneSelection } from "./prune-selection";

const document = twoPartDocument();

describe("pruneSelection", () => {
  it("garde la même liste quand tout existe", () => {
    const selection: Selection = [
      { kind: ESelectionKind.PART, partId: "a" },
      { kind: ESelectionKind.ANCHOR, partId: "a", anchorId: "h1" },
      { kind: ESelectionKind.HANDLE, partId: "b", anchorId: "p0", side: EHandleSide.IN },
      { kind: ESelectionKind.SEGMENT, partId: "b", anchorId: "p3" },
    ];
    expect(pruneSelection(document, selection)).toBe(selection);
  });

  it("retire les pièces et les ancres disparues", () => {
    const kept = { kind: ESelectionKind.ANCHOR, partId: "a", anchorId: "o0" } as const;
    const selection: Selection = [
      { kind: ESelectionKind.PART, partId: "z" },
      kept,
      { kind: ESelectionKind.SEGMENT, partId: "a", anchorId: "z" },
      { kind: ESelectionKind.ANCHOR, partId: "z", anchorId: "o0" },
    ];
    expect(pruneSelection(document, selection)).toEqual([kept]);
  });
});
