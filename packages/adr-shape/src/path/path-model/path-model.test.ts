import { describe, expectTypeOf, it } from "vitest";

import type { IAnchor } from "../anchor";
import type { IContour, IPath } from "./path-model";

describe("IPath", () => {
  it("porte des ancres en lecture seule et un indicateur de fermeture", () => {
    expectTypeOf<IPath["anchors"]>().toEqualTypeOf<readonly IAnchor[]>();
    expectTypeOf<IPath["closed"]>().toEqualTypeOf<boolean>();
  });
});

describe("IContour", () => {
  it("porte un extérieur et des trous", () => {
    expectTypeOf<IContour["outer"]>().toEqualTypeOf<IPath>();
    expectTypeOf<IContour["holes"]>().toEqualTypeOf<readonly IPath[]>();
  });
});
