import { describe, expectTypeOf, it } from "vitest";

import type { IEditorLocale } from "../../react";
import type { IShapeUiLocale } from "./shape-ui-locale";

describe("IShapeUiLocale", () => {
  it("contient la locale de l'éditeur headless", () => {
    expectTypeOf<IShapeUiLocale["editor"]>().toEqualTypeOf<IEditorLocale>();
  });

  it("libelle chaque type d'ancre", () => {
    expectTypeOf<keyof IShapeUiLocale["anchor"]["kinds"]>().toEqualTypeOf<
      "corner" | "smooth" | "symmetric" | "sharp"
    >();
  });
});
