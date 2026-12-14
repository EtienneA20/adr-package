import { describe, expectTypeOf, it } from "vitest";

import type { IShapeDocument } from "../../document";
import type { ShapeCommand } from "../shape-command";
import type { ICommandResult } from "./command-result";

describe("ICommandResult", () => {
  it("porte le document et l'inverse", () => {
    expectTypeOf<ICommandResult>().toEqualTypeOf<{
      readonly document: IShapeDocument;
      readonly inverse: ShapeCommand;
    }>();
  });
});
