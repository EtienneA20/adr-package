import { describe, expectTypeOf, it } from "vitest";

import type { IExecuteOptions } from "./execute-options";

describe("IExecuteOptions", () => {
  it("accepte un groupe et un libellé facultatifs", () => {
    expectTypeOf<IExecuteOptions>().toEqualTypeOf<{
      readonly group?: string;
      readonly label?: string;
    }>();
  });
});
