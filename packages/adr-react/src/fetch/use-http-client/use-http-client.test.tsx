import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useHttpClient } from "./use-http-client";

describe("useHttpClient", () => {
  it("lève une erreur explicite hors d'un HttpProvider", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => renderHook(() => useHttpClient())).toThrow("Aucun HttpProvider trouvé");
    vi.restoreAllMocks();
  });
});
