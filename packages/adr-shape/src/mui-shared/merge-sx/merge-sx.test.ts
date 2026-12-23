import { describe, expect, it } from "vitest";

import { mergeSx } from "./merge-sx";

describe("mergeSx", () => {
  it("met les styles bout à bout, ceux de l'application en dernier", () => {
    expect(mergeSx({ p: 1 }, [{ m: 2 }, false], { p: 3 })).toEqual([
      { p: 1 },
      { m: 2 },
      false,
      { p: 3 },
    ]);
  });

  it("ignore les styles absents", () => {
    expect(mergeSx(undefined, { p: 1 }, undefined)).toEqual([{ p: 1 }]);
  });
});
