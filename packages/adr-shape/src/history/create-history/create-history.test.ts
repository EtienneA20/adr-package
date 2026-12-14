import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { createHistory, DEFAULT_HISTORY_LIMIT } from "./create-history";

describe("createHistory", () => {
  it("crée un historique vide à la limite par défaut", () => {
    expect(createHistory()).toEqual({ past: [], future: [], limit: DEFAULT_HISTORY_LIMIT });
    expect(DEFAULT_HISTORY_LIMIT).toBe(100);
  });

  it("accepte une limite entière positive", () => {
    expect(createHistory({ limit: 1 }).limit).toBe(1);
  });

  it.each([0, -3, 2.5, Number.NaN, Number.POSITIVE_INFINITY])(
    "refuse la limite %d (INVALID_ARGUMENT)",
    (limit) => {
      expect(() => createHistory({ limit })).toThrow(
        expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
      );
    },
  );
});
