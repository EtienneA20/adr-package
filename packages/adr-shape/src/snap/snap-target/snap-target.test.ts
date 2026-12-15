import { describe, expectTypeOf, it } from "vitest";

import type { IVec2 } from "../../vector";
import type { ESnapKind } from "../snap-kind";
import type { ISnapTarget } from "./snap-target";

describe("ISnapTarget", () => {
  it("situe la cible dans le document et garde son ancre ou son nom, facultatifs", () => {
    expectTypeOf<ISnapTarget["kind"]>().toEqualTypeOf<ESnapKind>();
    expectTypeOf<ISnapTarget["position"]>().toEqualTypeOf<IVec2>();
    expectTypeOf<ISnapTarget["anchorId"]>().toEqualTypeOf<string | undefined>();
    expectTypeOf<ISnapTarget["name"]>().toEqualTypeOf<string | undefined>();
  });
});
