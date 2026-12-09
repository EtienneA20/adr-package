import { describe, expect, expectTypeOf, it } from "vitest";

import { EDrizzleDialect } from "./drizzle-dialect";

describe("EDrizzleDialect", () => {
  it("liste les bases prises en charge", () => {
    expect(Object.values(EDrizzleDialect)).toEqual(["sqlite", "postgresql"]);
    expectTypeOf<EDrizzleDialect>().toEqualTypeOf<"sqlite" | "postgresql">();
  });
});
