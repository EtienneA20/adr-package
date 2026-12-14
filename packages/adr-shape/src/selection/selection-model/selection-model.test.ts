import { describe, expectTypeOf, it } from "vitest";

import type { EHandleSide } from "../../edit";
import type { Selection, SelectionItem } from "./selection-model";

describe("SelectionItem", () => {
  it("distingue les éléments par leur type", () => {
    expectTypeOf<Extract<SelectionItem, { kind: "handle" }>["side"]>().toEqualTypeOf<EHandleSide>();
    expectTypeOf<Extract<SelectionItem, { kind: "part" }>>().not.toHaveProperty("anchorId");
    expectTypeOf<Selection>().toEqualTypeOf<readonly SelectionItem[]>();
  });
});
