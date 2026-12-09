import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createTestHttp, type ITestRequest, type ITestResponse } from "../test-http";
import { useHttpCrudMutations } from "./use-http-crud-mutations";

interface ITodo {
  id: number;
  title: string;
  done: boolean;
}

const todo: ITodo = { id: 1, title: "Acheter du pain", done: false };

/**
 * Faux serveur de la ressource `/todos` : renvoie l'entité, ou 404 pour l'identifiant 404.
 *
 * @param request - Requête reçue.
 * @returns La réponse.
 */
function todos(request: ITestRequest): ITestResponse {
  if (request.url.endsWith("/404")) return { status: 404, data: { status: 404 } };
  return { data: todo };
}

/**
 * Promesse résolue à la demande, pour garder une écriture en cours pendant le test.
 *
 * @returns La promesse et sa fonction de résolution.
 */
function deferred(): { promise: Promise<void>; resolve: () => void } {
  let resolve = (): void => undefined;
  const promise = new Promise<void>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

describe("useHttpCrudMutations", () => {
  it("crée, modifie (PATCH par défaut) et supprime sans charger de liste", async () => {
    const http = createTestHttp(todos);
    const { result } = renderHook(() => useHttpCrudMutations<ITodo>("/todos"), {
      wrapper: http.wrapper,
    });
    await act(async () => {
      await result.current.create.mutateAsync({ title: "Acheter du pain" });
      await result.current.update.mutateAsync({ id: 1, data: { done: true } });
      await result.current.remove.mutateAsync("a/b");
    });
    expect(http.requests).toEqual([
      { method: "post", url: "/todos", params: undefined, data: { title: "Acheter du pain" } },
      { method: "patch", url: "/todos/1", params: undefined, data: { done: true } },
      { method: "delete", url: "/todos/a%2Fb", params: undefined, data: undefined },
    ]);
  });

  it("modifie avec PUT et valide l'entité reçue avec parseItem", async () => {
    const http = createTestHttp(todos);
    const { result } = renderHook(
      () =>
        useHttpCrudMutations<ITodo>("/todos", {
          updateMethod: "put",
          parseItem: (data) => ({ ...(data as ITodo), title: "validé" }),
        }),
      { wrapper: http.wrapper },
    );
    let updated: ITodo | undefined;
    await act(async () => {
      updated = await result.current.update.mutateAsync({ id: 1, data: { done: true } });
    });
    expect(http.requests[0]).toMatchObject({ method: "put", url: "/todos/1" });
    expect(updated?.title).toBe("validé");
  });

  it("expose les identifiants en cours, y compris pour deux envois simultanés", async () => {
    const gate = deferred();
    const http = createTestHttp(todos);
    const slowClient = http.client.interceptors.request.use(async (config) => {
      await gate.promise;
      return config;
    });
    const { result } = renderHook(() => useHttpCrudMutations<ITodo>("/todos"), {
      wrapper: http.wrapper,
    });
    expect(result.current.pendingIds.size).toBe(0);

    act(() => {
      result.current.update.mutate({ id: 1, data: { done: true } });
      result.current.remove.mutate("2");
    });
    await waitFor(() => {
      expect([...result.current.pendingIds]).toEqual([1, "2"]);
    });
    expect(result.current.isPending(1)).toBe(true);
    expect(result.current.isPending("1")).toBe(true);
    expect(result.current.isPending(2)).toBe(true);
    expect(result.current.isPending(3)).toBe(false);

    gate.resolve();
    await waitFor(() => {
      expect(result.current.pendingIds.size).toBe(0);
    });
    http.client.interceptors.request.eject(slowClient);
  });

  it("partage les identifiants en cours entre deux hooks de la même ressource", async () => {
    const gate = deferred();
    const http = createTestHttp(todos);
    http.client.interceptors.request.use(async (config) => {
      await gate.promise;
      return config;
    });
    const { result } = renderHook(
      () => ({
        dialog: useHttpCrudMutations<ITodo>("/todos"),
        list: useHttpCrudMutations<ITodo>("/todos"),
        other: useHttpCrudMutations<ITodo>("/projets"),
      }),
      { wrapper: http.wrapper },
    );
    act(() => {
      result.current.dialog.update.mutate({ id: 7, data: { title: "Relire" } });
    });
    await waitFor(() => {
      expect(result.current.list.isPending(7)).toBe(true);
    });
    expect(result.current.other.isPending(7)).toBe(false);
    gate.resolve();
  });

  it("libère l'identifiant quand l'écriture échoue", async () => {
    const http = createTestHttp(todos);
    const { result } = renderHook(() => useHttpCrudMutations<ITodo>("/todos"), {
      wrapper: http.wrapper,
    });
    await act(async () => {
      await expect(result.current.remove.mutateAsync(404)).rejects.toMatchObject({ status: 404 });
    });
    await waitFor(() => {
      expect(result.current.remove.error).toMatchObject({ status: 404 });
    });
    expect(result.current.isPending(404)).toBe(false);
  });

  it("ignore une création, même avec un identifiant choisi par le client", async () => {
    const gate = deferred();
    const http = createTestHttp(todos);
    http.client.interceptors.request.use(async (config) => {
      await gate.promise;
      return config;
    });
    const { result } = renderHook(() => useHttpCrudMutations<ITodo>("/todos"), {
      wrapper: http.wrapper,
    });
    act(() => {
      result.current.create.mutate({ id: 5, title: "Nouvelle" });
    });
    await waitFor(() => {
      expect(result.current.create.isPending).toBe(true);
    });
    expect(result.current.pendingIds.size).toBe(0);
    gate.resolve();
  });
});
