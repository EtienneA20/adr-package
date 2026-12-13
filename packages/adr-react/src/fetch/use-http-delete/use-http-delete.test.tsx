import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createTestHttp } from "../test-http";
import { useHttpDelete } from "./use-http-delete";

describe("useHttpDelete", () => {
  it("supprime sans corps et rafraîchit la collection", async () => {
    const http = createTestHttp(() => ({ status: 204 }));
    const invalidate = vi.spyOn(http.queryClient, "invalidateQueries");
    const { result } = renderHook(() => useHttpDelete((id: string) => `/livres/${id}`), {
      wrapper: http.wrapper,
    });
    await act(async () => {
      await result.current.mutateAsync("b-1");
    });
    expect(http.requests[0]).toEqual({
      method: "delete",
      url: "/livres/b-1",
      params: undefined,
      data: undefined,
    });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["http", "livres"] });
  });

  it("rafraîchit l'URL elle-même quand elle n'a qu'un segment", async () => {
    const http = createTestHttp(() => ({ status: 204 }));
    const invalidate = vi.spyOn(http.queryClient, "invalidateQueries");
    const { result } = renderHook(() => useHttpDelete("/session"), { wrapper: http.wrapper });
    await act(async () => {
      await result.current.mutateAsync();
    });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["http", "session"] });
  });

  it("ignore les / finaux de l'URL pour trouver la collection", async () => {
    const http = createTestHttp(() => ({ status: 204 }));
    const invalidate = vi.spyOn(http.queryClient, "invalidateQueries");
    const { result } = renderHook(() => useHttpDelete("/livres/b-1///?force=1"), {
      wrapper: http.wrapper,
    });
    await act(async () => {
      await result.current.mutateAsync();
    });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["http", "livres"] });
  });

  it("trouve la collection en temps linéaire malgré une longue suite de / (ReDoS)", async () => {
    const http = createTestHttp(() => ({ status: 204 }));
    const invalidate = vi.spyOn(http.queryClient, "invalidateQueries");
    const { result } = renderHook(() => useHttpDelete(`/livres${"/".repeat(100_000)}b-1`), {
      wrapper: http.wrapper,
    });
    const start = Date.now();
    await act(async () => {
      await result.current.mutateAsync();
    });
    expect(Date.now() - start).toBeLessThan(5_000);
    expect(invalidate).toHaveBeenCalledTimes(1);
  });
});
