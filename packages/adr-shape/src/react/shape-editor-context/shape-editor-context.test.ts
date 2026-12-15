import { describe, expect, it } from "vitest";

import { ShapeEditorContext } from "./shape-editor-context";

describe("ShapeEditorContext", () => {
  it("n'a pas de store par défaut", () => {
    expect(ShapeEditorContext).toBeDefined();
    expect(
      (ShapeEditorContext as unknown as { _currentValue: unknown })._currentValue,
    ).toBeUndefined();
  });
});
