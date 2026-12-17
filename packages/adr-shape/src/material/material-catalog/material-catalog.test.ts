import { describe, expectTypeOf, it } from "vitest";

import type { IMaterial } from "../material";
import type { IMaterialCatalog, IMaterialPage, IMaterialQuery } from "./material-catalog";

describe("IMaterialCatalog", () => {
  it("liste par page et charge un matériau, de façon asynchrone", () => {
    expectTypeOf<IMaterialCatalog["list"]>().parameters.toEqualTypeOf<[IMaterialQuery?]>();
    expectTypeOf<IMaterialCatalog["list"]>().returns.toEqualTypeOf<Promise<IMaterialPage>>();
    expectTypeOf<IMaterialCatalog["load"]>().returns.toEqualTypeOf<Promise<IMaterial>>();
    expectTypeOf<object>().toExtend<IMaterialQuery>();
  });
});
