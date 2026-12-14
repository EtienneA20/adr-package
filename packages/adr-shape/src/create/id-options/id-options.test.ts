import { describe, expectTypeOf, it } from "vitest";

import type { IIdOptions } from "./id-options";

describe("IIdOptions", () => {
  it("accepte un générateur d'identifiants facultatif", () => {
    expectTypeOf<IIdOptions["createId"]>().toEqualTypeOf<(() => string) | undefined>();
  });
});
