import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createTestHttp } from "../test-http";
import { useHttpPut } from "./use-http-put";

describe("useHttpPut", () => {
  it("remplace la ressource et rafraîchit sa collection", async () => {
    const http = createTestHttp(() => ({ data: { id: "b-1", title: "Germinal" } }));
    const invalidate = vi.spyOn(http.queryClient, "invalidateQueries");
    const { result } = renderHook(
      () => useHttpPut((book: { id: string; title: string }) => `/livres/${book.id}?notify=1`),
      { wrapper: http.wrapper },
    );
    await act(async () => {
      await result.current.mutateAsync({ id: "b-1", title: "Germinal" });
    });
    expect(http.requests[0]).toMatchObject({ method: "put", url: "/livres/b-1?notify=1" });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["http", "livres"] });
  });
});
