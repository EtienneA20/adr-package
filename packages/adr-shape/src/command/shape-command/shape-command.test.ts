import { describe, expectTypeOf, it } from "vitest";

import type { EShapeCommandType } from "../command-type";
import type { IBatchCommand, IMoveAnchorCommand, ShapeCommand } from "./shape-command";

describe("ShapeCommand", () => {
  it("couvre exactement les types de EShapeCommandType", () => {
    expectTypeOf<ShapeCommand["type"]>().toEqualTypeOf<EShapeCommandType>();
  });

  it("se discrimine par type", () => {
    expectTypeOf<
      Extract<ShapeCommand, { type: "move-anchor" }>
    >().toEqualTypeOf<IMoveAnchorCommand>();
    expectTypeOf<IBatchCommand["commands"]>().toEqualTypeOf<readonly ShapeCommand[]>();
  });
});
