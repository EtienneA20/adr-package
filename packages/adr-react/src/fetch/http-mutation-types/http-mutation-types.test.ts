import { describe, expectTypeOf, it } from "vitest";

import type { HttpMutationUrl, IUseHttpMutationOptions } from "./http-mutation-types";

describe("types des écritures HTTP", () => {
  it("acceptent une URL fixe ou calculée à partir des variables", () => {
    expectTypeOf<"/livres">().toExtend<HttpMutationUrl<{ id: string }>>();
    expectTypeOf<(book: { id: string }) => string>().toExtend<HttpMutationUrl<{ id: string }>>();
  });

  it("typent le corps calculé et la liste des URLs à rafraîchir", () => {
    expectTypeOf<IUseHttpMutationOptions<unknown, { id: string }>["body"]>().toEqualTypeOf<
      ((variables: { id: string }) => unknown) | undefined
    >();
    expectTypeOf<IUseHttpMutationOptions<unknown, void>["invalidate"]>().toEqualTypeOf<
      readonly string[] | false | undefined
    >();
  });
});
