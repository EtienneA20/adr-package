import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createTestHttp } from "../test-http";
import { useHttpPatch } from "./use-http-patch";

describe("useHttpPatch", () => {
  it("modifie la ressource et rafraîchit sa collection et ses fiches", async () => {
    const http = createTestHttp(() => ({ data: { id: "b-1", title: "Dune" } }));
    const invalidate = vi.spyOn(http.queryClient, "invalidateQueries");
    const { result } = renderHook(() => useHttpPatch("/livres/b-1/"), { wrapper: http.wrapper });
    await act(async () => {
      await result.current.mutateAsync({ title: "Dune" });
    });
    expect(http.requests[0]).toMatchObject({
      method: "patch",
      url: "/livres/b-1/",
      data: { title: "Dune" },
    });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["http", "livres"] });
  });
});
