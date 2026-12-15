import { describe, expect, it } from "vitest";

import { ESelectionKind } from "../selection-kind";
import { isSelected } from "./is-selected";

const anchor = { kind: ESelectionKind.ANCHOR, partId: "a", anchorId: "o0" } as const;

describe("isSelected", () => {
  it("reconnaît un élément équivalent, pas un autre", () => {
    expect(isSelected([{ ...anchor }], anchor)).toBe(true);
    expect(isSelected([anchor], { ...anchor, kind: ESelectionKind.SEGMENT })).toBe(false);
    expect(isSelected([], anchor)).toBe(false);
  });
});
