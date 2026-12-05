import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createTestHttp } from "../test-http";
import { useApiMutation } from "./use-api-mutation";

describe("useApiMutation", () => {
  it("renvoie le résultat de mutationFn", async () => {
    const http = createTestHttp((request) => ({ data: request.data }));
    const { result } = renderHook(
      () =>
        useApiMutation({
          mutationFn: (bookId: string) =>
            http.client.post("/prets", { bookId }).then((r) => r.data as unknown),
        }),
      { wrapper: http.wrapper },
    );
    let loan: unknown;
    await act(async () => {
      loan = await result.current.mutateAsync("b-1");
    });
    expect(loan).toEqual({ bookId: "b-1" });
  });

  it("convertit une erreur d'Axios en ApiRequestError", async () => {
    const http = createTestHttp(() => ({
      status: 409,
      data: { type: "about:blank", title: "Conflit", status: 409, code: "CONFLICT" },
    }));
    const { result } = renderHook(
      () => useApiMutation({ mutationFn: () => http.client.post("/prets") }),
      { wrapper: http.wrapper },
    );
    act(() => {
      result.current.mutate();
    });
    await waitFor(() => {
      expect(result.current.error).toMatchObject({ code: "CONFLICT" });
    });
  });

  it("reste inactif sans mutationFn", () => {
    const http = createTestHttp(() => ({}));
    const { result } = renderHook(() => useApiMutation({ mutationKey: ["prets"] }), {
      wrapper: http.wrapper,
    });
    expect(result.current.isIdle).toBe(true);
  });
});
