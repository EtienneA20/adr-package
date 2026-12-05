import { isApiRequestError } from "@etiennea20/adr-misc/contract";
import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createTestHttp } from "../test-http";
import { useHttpGet } from "./use-http-get";

const germinal = { id: "b-1", title: "Germinal" };

describe("useHttpGet", () => {
  it("lit la ressource avec ses paramètres", async () => {
    const http = createTestHttp(() => ({ data: germinal }));
    const { result } = renderHook(
      () => useHttpGet("/livres/b-1", { params: { expand: "auteur" } }),
      {
        wrapper: http.wrapper,
      },
    );
    await waitFor(() => {
      expect(result.current.data).toEqual(germinal);
    });
    expect(http.requests).toEqual([
      { method: "get", url: "/livres/b-1", params: { expand: "auteur" }, data: undefined },
    ]);
  });

  it("attend tant que l'URL est absente", () => {
    const http = createTestHttp(() => ({ data: germinal }));
    const { result } = renderHook(() => useHttpGet(null), { wrapper: http.wrapper });
    expect(result.current.isPending).toBe(true);
    expect(result.current.fetchStatus).toBe("idle");
    expect(http.requests).toHaveLength(0);
  });

  it("convertit une réponse d'erreur en ApiRequestError", async () => {
    const http = createTestHttp(() => ({
      status: 404,
      data: { type: "about:blank", title: "Introuvable", status: 404, code: "NOT_FOUND" },
      headers: { "x-request-id": "req-9" },
    }));
    const { result } = renderHook(() => useHttpGet("/livres/inconnu"), { wrapper: http.wrapper });
    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
    expect(isApiRequestError(result.current.error)).toBe(true);
    expect(result.current.error).toMatchObject({ code: "NOT_FOUND", requestId: "req-9" });
  });

  it("valide le corps avec parse", async () => {
    const http = createTestHttp(() => ({ data: { id: 1 } }));
    const { result } = renderHook(
      () =>
        useHttpGet("/livres/1", {
          parse: () => {
            throw new TypeError("Livre invalide");
          },
        }),
      { wrapper: http.wrapper },
    );
    await waitFor(() => {
      expect(result.current.error).toBeInstanceOf(TypeError);
    });
  });
});
