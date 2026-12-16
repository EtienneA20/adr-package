import { describe, expectTypeOf, it } from "vitest";

import type { ISurfacePattern } from "../surface-pattern";
import type { IPartAppearance } from "./part-appearance";

describe("IPartAppearance", () => {
  it("associe un matériau par défaut, des matériaux par zone et des motifs", () => {
    expectTypeOf<IPartAppearance["materialId"]>().toEqualTypeOf<string | undefined>();
    expectTypeOf<IPartAppearance["zoneMaterials"]["side"]>().toEqualTypeOf<string | undefined>();
    expectTypeOf<IPartAppearance["patterns"]>().toEqualTypeOf<readonly ISurfacePattern[]>();
  });
});
