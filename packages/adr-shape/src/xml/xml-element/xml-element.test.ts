import { describe, expectTypeOf, it } from "vitest";

import type { IXmlElement } from "./xml-element";

describe("IXmlElement", () => {
  it("range les attributs dans une table et les enfants dans une liste", () => {
    expectTypeOf<IXmlElement["attributes"]>().toEqualTypeOf<ReadonlyMap<string, string>>();
    expectTypeOf<IXmlElement["children"]>().toEqualTypeOf<readonly IXmlElement[]>();
  });
});
