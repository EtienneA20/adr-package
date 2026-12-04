import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useRHFFormContext } from "./use-rhf-form-context";

describe("useRHFFormContext", () => {
  it("renvoie un contexte neutre hors d'un RHFFormProvider", async () => {
    const { result } = renderHook(() => useRHFFormContext());
    expect(result.current.mode).toBe("edit");
    expect(result.current.fieldDefaults).toEqual({});
    expect(result.current.pendingDraft).toBeUndefined();
    expect(result.current.fieldLabel("title")).toBeUndefined();
    const unregister = result.current.registerField("title", "Titre");
    expect(() => {
      unregister();
    }).not.toThrow();
    await expect(result.current.submit()).resolves.toBeUndefined();
  });
});
