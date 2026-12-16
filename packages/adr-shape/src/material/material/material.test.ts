import { describe, expectTypeOf, it } from "vitest";

import type { EMaterialFinish } from "../material-finish";
import type { IMaterial, IMaterialMaps, IMaterialTint } from "./material";

describe("IMaterial", () => {
  it("décrit un matériau sérialisable, aux cartes et à la teinte facultatives", () => {
    expectTypeOf<IMaterial["maps"]>().toEqualTypeOf<IMaterialMaps>();
    expectTypeOf<IMaterial["tint"]>().toEqualTypeOf<IMaterialTint | undefined>();
    expectTypeOf<IMaterial["finish"]>().toEqualTypeOf<EMaterialFinish>();
    expectTypeOf<object>().toExtend<IMaterialMaps>();
  });
});
