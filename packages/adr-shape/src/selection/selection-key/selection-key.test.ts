import { describe, expect, it } from "vitest";

import { EHandleSide } from "../../edit";
import { ESelectionKind } from "../selection-kind";
import { selectionKey } from "./selection-key";

describe("selectionKey", () => {
  it("donne une clé distincte par type, pièce, ancre et côté", () => {
    const keys = [
      selectionKey({ kind: ESelectionKind.PART, partId: "a" }),
      selectionKey({ kind: ESelectionKind.ANCHOR, partId: "a", anchorId: "o0" }),
      selectionKey({ kind: ESelectionKind.SEGMENT, partId: "a", anchorId: "o0" }),
      selectionKey({
        kind: ESelectionKind.HANDLE,
        partId: "a",
        anchorId: "o0",
        side: EHandleSide.IN,
      }),
      selectionKey({
        kind: ESelectionKind.HANDLE,
        partId: "a",
        anchorId: "o0",
        side: EHandleSide.OUT,
      }),
    ];
    expect(new Set(keys).size).toBe(5);
    expect(keys[1]).toBe('["anchor","a","o0"]');
  });

  it("ne confond pas des identifiants qui contiennent des séparateurs", () => {
    const a = selectionKey({ kind: ESelectionKind.ANCHOR, partId: "a,b", anchorId: "c" });
    const b = selectionKey({ kind: ESelectionKind.ANCHOR, partId: "a", anchorId: "b,c" });
    expect(a).not.toBe(b);
  });
});
