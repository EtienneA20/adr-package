import { describe, expectTypeOf, it } from "vitest";

import type { IEdgeRange, INamedPoint, IPathLocation } from "./path-location";

describe("IPathLocation", () => {
  it("désigne une ancre et un paramètre", () => {
    expectTypeOf<IPathLocation>().toEqualTypeOf<{
      readonly anchorId: string;
      readonly t: number;
    }>();
  });
});

describe("INamedPoint et IEdgeRange", () => {
  it("s'appuient sur IPathLocation", () => {
    expectTypeOf<INamedPoint["location"]>().toEqualTypeOf<IPathLocation>();
    expectTypeOf<IEdgeRange["start"]>().toEqualTypeOf<IPathLocation>();
    expectTypeOf<IEdgeRange["end"]>().toEqualTypeOf<IPathLocation>();
  });
});
