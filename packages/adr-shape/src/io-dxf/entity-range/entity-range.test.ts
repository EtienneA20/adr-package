import { describe, expect, it } from "vitest";

import type { IDxfEntity, IDxfPair } from "../dxf-reader";
import { isEntityWithinRange } from "./entity-range";

const entity = (pairs: IDxfPair[], vertices: IDxfEntity[] = []): IDxfEntity => ({
  type: "LINE",
  pairs,
  vertices,
});

describe("isEntityWithinRange", () => {
  it("borne les coordonnées par la limite et les rayons par une valeur fixe", () => {
    expect(isEntityWithinRange(entity([{ code: 10, value: "100" }]), 100)).toBe(true);
    expect(isEntityWithinRange(entity([{ code: 21, value: "-101" }]), 100)).toBe(false);
    expect(isEntityWithinRange(entity([{ code: 40, value: "101" }]), 100)).toBe(true);
    expect(isEntityWithinRange(entity([{ code: 42, value: "1e300" }]), 100)).toBe(false);
  });

  it("ignore les groupes non géométriques et les valeurs illisibles", () => {
    const pairs = [
      { code: 8, value: "1e300" },
      { code: 30, value: "1e300" },
      { code: 62, value: "1e300" },
      { code: 10, value: "abc" },
    ];
    expect(isEntityWithinRange(entity(pairs), 100)).toBe(true);
  });

  it("contrôle aussi les sommets d'une polyligne", () => {
    const vertex = entity([{ code: 10, value: "1e9" }]);
    expect(isEntityWithinRange(entity([], [vertex]), 100)).toBe(false);
  });
});
