import { describe, expectTypeOf, it } from "vitest";

import type { IUrlAdapter, IUrlNavigateOptions } from "./url-adapter";

describe("IUrlAdapter", () => {
  it("décrit des paramètres texte et une navigation avec l'option replace", () => {
    expectTypeOf<IUrlAdapter["params"]>().toEqualTypeOf<Readonly<Record<string, string>>>();
    expectTypeOf<IUrlAdapter["navigate"]>().parameters.toEqualTypeOf<
      [Readonly<Record<string, string>>, IUrlNavigateOptions]
    >();
    expectTypeOf<IUrlNavigateOptions>().toEqualTypeOf<{ replace: boolean }>();
  });

  it("accepte un adaptateur maison écrit comme un objet littéral", () => {
    const adapter = { params: { page: "2" }, navigate: () => undefined };
    expectTypeOf(adapter).toExtend<IUrlAdapter>();
  });
});
