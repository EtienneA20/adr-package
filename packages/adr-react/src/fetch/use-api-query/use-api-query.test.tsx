import { skipToken } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createTestHttp } from "../test-http";
import { useApiQuery } from "./use-api-query";

describe("useApiQuery", () => {
  it("renvoie la donnée de queryFn", async () => {
    const http = createTestHttp(() => ({ data: { total: 3 } }));
    const { result } = renderHook(
      () =>
        useApiQuery({
          queryKey: ["stats"],
          queryFn: () => http.client.get("/stats").then((r) => r.data as unknown),
        }),
      { wrapper: http.wrapper },
    );
    await waitFor(() => {
      expect(result.current.data).toEqual({ total: 3 });
    });
  });

  it("convertit une erreur d'Axios en ApiRequestError", async () => {
    const http = createTestHttp(() => ({
      status: 503,
      data: { type: "about:blank", title: "Indisponible", status: 503, code: "INTERNAL_ERROR" },
    }));
    const { result } = renderHook(
      () => useApiQuery({ queryKey: ["stats"], queryFn: () => http.client.get("/stats") }),
      { wrapper: http.wrapper },
    );
    await waitFor(() => {
      expect(result.current.error).toMatchObject({ status: 503, code: "INTERNAL_ERROR" });
    });
  });

  it("accepte skipToken", () => {
    const http = createTestHttp(() => ({}));
    const { result } = renderHook(() => useApiQuery({ queryKey: ["stats"], queryFn: skipToken }), {
      wrapper: http.wrapper,
    });
    expect(result.current.fetchStatus).toBe("idle");
  });
});
