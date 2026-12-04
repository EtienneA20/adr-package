import type { BaseSyntheticEvent } from "react";
import { describe, expectTypeOf, it } from "vitest";

import type {
  IRHFFieldDefaults,
  IRHFFormContext,
  IRHFFormDraftOptions,
  IRHFPendingDraft,
  RHFFormMode,
} from "./rhf-form-types";

describe("types du RHFFormProvider", () => {
  it("limitent le mode à la saisie et à la consultation", () => {
    expectTypeOf<RHFFormMode>().toEqualTypeOf<"edit" | "view">();
  });

  it("rendent facultatives toutes les valeurs par défaut des champs", () => {
    expectTypeOf<object>().toExtend<IRHFFieldDefaults>();
    expectTypeOf<{ key: string }>().toExtend<IRHFFormDraftOptions>();
  });

  it("décrivent le contexte lu par les champs", () => {
    expectTypeOf<IRHFFormContext["submit"]>().toEqualTypeOf<
      (event?: BaseSyntheticEvent) => Promise<void>
    >();
    expectTypeOf<IRHFFormContext["pendingDraft"]>().toEqualTypeOf<IRHFPendingDraft | undefined>();
  });
});
