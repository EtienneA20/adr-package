import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createTestHttp, type ITestRequest } from "../test-http";
import { useHttpCrud } from "./use-http-crud";

interface IBook {
  id: string;
  title: string;
}

const germinal: IBook = { id: "b 1", title: "Germinal" };

/**
 * Faux serveur de la ressource `/livres`.
 *
 * @param request - Requête reçue.
 * @returns La réponse.
 */
function books(request: ITestRequest): { data: unknown } {
  if (request.method === "get" && request.url === "/livres") {
    return { data: { items: [germinal], page: 1, pageSize: 20, hasNextPage: false } };
  }
  return { data: germinal };
}

describe("useHttpCrud", () => {
  it("charge la liste et la fiche demandées", async () => {
    const http = createTestHttp(books);
    const { result } = renderHook(
      () => useHttpCrud<IBook>("/livres", { listQuery: { page: 1 }, id: "b 1" }),
      { wrapper: http.wrapper },
    );
    await waitFor(() => {
      expect(result.current.list.data?.items).toEqual([germinal]);
      expect(result.current.detail.data).toEqual(germinal);
    });
    expect(http.requests.map((request) => request.url).sort()).toEqual([
      "/livres",
      "/livres/b%201",
    ]);
  });

  it("ne charge ni liste ni fiche sans requête ni identifiant", () => {
    const http = createTestHttp(books);
    renderHook(() => useHttpCrud<IBook>("/livres", { id: null }), { wrapper: http.wrapper });
    expect(http.requests).toHaveLength(0);
  });

  it("crée, modifie (PATCH par défaut) et supprime", async () => {
    const http = createTestHttp(books);
    const { result } = renderHook(() => useHttpCrud<IBook>("/livres"), { wrapper: http.wrapper });
    await act(async () => {
      await result.current.create.mutateAsync({ title: "Germinal" });
      await result.current.update.mutateAsync({ id: "b 1", data: { title: "Germinal (poche)" } });
      await result.current.remove.mutateAsync("b 1");
    });
    expect(http.requests).toEqual([
      { method: "post", url: "/livres", params: undefined, data: { title: "Germinal" } },
      {
        method: "patch",
        url: "/livres/b%201",
        params: undefined,
        data: { title: "Germinal (poche)" },
      },
      { method: "delete", url: "/livres/b%201", params: undefined, data: undefined },
    ]);
  });

  it("modifie avec PUT quand updateMethod vaut put", async () => {
    const http = createTestHttp(books);
    const { result } = renderHook(() => useHttpCrud<IBook>("/livres", { updateMethod: "put" }), {
      wrapper: http.wrapper,
    });
    await act(async () => {
      await result.current.update.mutateAsync({ id: 3, data: { title: "Dune" } });
    });
    expect(http.requests[0]).toMatchObject({ method: "put", url: "/livres/3" });
  });

  it("renvoie aussi les identifiants en cours d'écriture", () => {
    const http = createTestHttp(books);
    const { result } = renderHook(() => useHttpCrud<IBook>("/livres"), { wrapper: http.wrapper });
    expect(result.current.pendingIds.size).toBe(0);
    expect(result.current.isPending("b 1")).toBe(false);
  });
});
