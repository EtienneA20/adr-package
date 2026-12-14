import { describe, expect, it } from "vitest";

import { ESelectionKind } from "../selection-kind";
import { toggleSelection } from "./toggle-selection";

const a = { kind: ESelectionKind.PART, partId: "a" } as const;
const b = { kind: ESelectionKind.PART, partId: "b" } as const;

describe("toggleSelection", () => {
  it("ajoute un élément absent à la fin et retire un élément présent", () => {
    const selection = toggleSelection([a], b);
    expect(selection).toEqual([a, b]);
    expect(toggleSelection(selection, { ...a })).toEqual([b]);
  });

  it("ne modifie pas la sélection reçue", () => {
    const selection = [a];
    toggleSelection(selection, b);
    expect(selection).toEqual([a]);
  });
});
