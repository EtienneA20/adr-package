import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createTestHttp } from "../test-http";
import { useHttpPost } from "./use-http-post";

describe("useHttpPost", () => {
  it("envoie le corps, renvoie la réponse et rafraîchit la collection", async () => {
    const http = createTestHttp(() => ({ status: 201, data: { id: "b-9", title: "Dune" } }));
    const invalidate = vi.spyOn(http.queryClient, "invalidateQueries");
    const onSuccess = vi.fn();
    const { result } = renderHook(
      () => useHttpPost<{ id: string }, { title: string }>("/livres", { onSuccess }),
      {
        wrapper: http.wrapper,
      },
    );
    let created: { id: string } | undefined;
    await act(async () => {
      created = await result.current.mutateAsync({ title: "Dune" });
    });
    expect(created).toEqual({ id: "b-9", title: "Dune" });
    expect(http.requests[0]).toMatchObject({
      method: "post",
      url: "/livres",
      data: { title: "Dune" },
    });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["http", "livres"] });
    expect(onSuccess).toHaveBeenCalled();
  });

  it("convertit une erreur de validation en ApiRequestError avec ses problèmes", async () => {
    const http = createTestHttp(() => ({
      status: 400,
      data: {
        type: "about:blank",
        title: "Requête invalide",
        status: 400,
        code: "VALIDATION_FAILED",
        errors: [{ path: "title", message: "Le titre est obligatoire." }],
      },
    }));
    const { result } = renderHook(() => useHttpPost("/livres"), { wrapper: http.wrapper });
    act(() => {
      result.current.mutate({});
    });
    await waitFor(() => {
      expect(result.current.error).toMatchObject({
        code: "VALIDATION_FAILED",
        issues: [{ path: "title", message: "Le titre est obligatoire." }],
      });
    });
  });

  it("calcule l'URL et le corps, rafraîchit les URLs demandées, ou rien", async () => {
    const http = createTestHttp(() => ({ data: { id: "p-1" } }));
    const invalidate = vi.spyOn(http.queryClient, "invalidateQueries");
    const { result } = renderHook(
      () => ({
        cancel: useHttpPost(
          (loan: { id: string; reason: string }) => `/prets/${loan.id}/annulation`,
          {
            body: (loan) => ({ reason: loan.reason }),
            invalidate: ["/prets", "/livres"],
          },
        ),
        silent: useHttpPost("/journal", { invalidate: false }),
      }),
      { wrapper: http.wrapper },
    );
    await act(async () => {
      await result.current.cancel.mutateAsync({ id: "p-1", reason: "doublon" });
      await result.current.silent.mutateAsync({});
    });
    expect(http.requests[0]).toMatchObject({
      url: "/prets/p-1/annulation",
      data: { reason: "doublon" },
    });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["http", "prets"] });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["http", "livres"] });
    expect(invalidate).toHaveBeenCalledTimes(2);
  });
});
