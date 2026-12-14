import { describe, expect, expectTypeOf, it } from "vitest";

import type { IPart } from "../part";
import { SCHEMA_VERSION, type IShapeDocument } from "./shape-document";

describe("SCHEMA_VERSION", () => {
  it("vaut 1 jusqu'à la publication", () => {
    expect(SCHEMA_VERSION).toBe(1);
  });
});

describe("IShapeDocument", () => {
  it("porte la version et des pièces", () => {
    expectTypeOf<IShapeDocument["schemaVersion"]>().toEqualTypeOf<1>();
    expectTypeOf<IShapeDocument["parts"]>().toEqualTypeOf<readonly IPart[]>();
  });
});
