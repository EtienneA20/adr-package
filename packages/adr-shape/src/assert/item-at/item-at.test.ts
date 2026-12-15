import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { itemAt } from "./item-at";

describe("itemAt", () => {
  it("renvoie l'élément à l'index donné, y compris depuis la fin", () => {
    expect(itemAt(["a", "b", "c"], 1)).toBe("b");
    expect(itemAt(["a", "b", "c"], -1)).toBe("c");
  });

  it("lit aussi un tableau typé", () => {
    expect(itemAt(new Float32Array([1.5, 2.5]), 1)).toBe(2.5);
  });

  it("lève INVALID_ARGUMENT pour un index hors limites", () => {
    expect(() => itemAt([1], 3)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
    expect(() => itemAt([], 0)).toThrow("hors limites");
  });
});
