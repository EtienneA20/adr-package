import { act, renderHook, screen, waitFor } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { type HttpNotifier, HttpNotifierContext } from "../../http-shared";
import { HttpSnackbarProvider } from "../../http-snackbar";
import { createTestHttp, type ITestHttp, type ITestResponse } from "../test-http";
import { useHttpCrud } from "../use-http-crud";
import { useHttpGet } from "../use-http-get";
import { useHttpPost } from "../use-http-post";

/**
 * Faux serveur dont les écritures sont observées.
 *
 * @param reply - Réponse à chaque requête.
 * @returns Le banc de test et l'espion des résultats.
 */
function setup(reply: ITestResponse): ITestHttp & { notifier: ReturnType<typeof vi.fn> } {
  const http = createTestHttp(() => reply);
  const notifier = vi.fn<HttpNotifier>();
  function wrapper(props: { children: ReactNode }): ReactElement {
    return http.wrapper({
      children: (
        <HttpNotifierContext.Provider value={notifier}>
          {props.children}
        </HttpNotifierContext.Provider>
      ),
    });
  }
  return { ...http, wrapper, notifier };
}

describe("useHttpMutation et la snackbar HTTP", () => {
  it("transmet le statut et le corps brut d'une réussite, même filtré par parse", async () => {
    const data = { id: 1, message: "Livre créé" };
    const { wrapper, notifier } = setup({ status: 201, data });
    const { result } = renderHook(() => useHttpPost("/livres", { parse: () => "filtré" }), {
      wrapper,
    });
    await act(async () => {
      expect(await result.current.mutateAsync({})).toBe("filtré");
    });
    expect(notifier.mock.calls).toEqual([
      [{ ok: true, method: "post", url: "/livres", status: 201, data }],
    ]);
  });

  it("transmet un échec une seule fois, après les nouvelles tentatives, puis appelle onError", async () => {
    const { wrapper, notifier, requests } = setup({ status: 503 });
    const onError = vi.fn();
    const { result } = renderHook(
      () => useHttpPost("/livres", { retry: 1, retryDelay: 0, onError }),
      { wrapper },
    );
    act(() => {
      result.current.mutate({});
    });
    await waitFor(() => {
      expect(onError).toHaveBeenCalledTimes(1);
    });
    expect(requests).toHaveLength(2);
    expect(notifier).toHaveBeenCalledTimes(1);
    expect(notifier.mock.calls[0]?.[0]).toMatchObject({
      ok: false,
      url: "/livres",
      error: { status: 503 },
    });
  });

  it("ne transmet rien avec snackbar: false, ni pour une lecture", async () => {
    const { wrapper, notifier } = setup({ data: { message: "Bonjour" } });
    const { result } = renderHook(
      () => ({
        post: useHttpPost("/journal", { snackbar: false }),
        crud: useHttpCrud("/auteurs", { snackbar: false }),
        read: useHttpGet("/livres"),
      }),
      { wrapper },
    );
    await act(async () => {
      await result.current.post.mutateAsync({});
      await result.current.crud.create.mutateAsync({});
      await result.current.crud.update.mutateAsync({ id: 1, data: {} });
      await result.current.crud.remove.mutateAsync(1);
    });
    await waitFor(() => {
      expect(result.current.read.isSuccess).toBe(true);
    });
    expect(notifier).not.toHaveBeenCalled();
  });

  it("affiche le message du back dans HttpSnackbarProvider", async () => {
    const http = createTestHttp(() => ({
      status: 404,
      data: { statusCode: 404, message: "Livre introuvable" },
    }));
    const { result } = renderHook(() => useHttpCrud("/livres"), {
      wrapper: (props: { children: ReactNode }) =>
        http.wrapper({ children: <HttpSnackbarProvider>{props.children}</HttpSnackbarProvider> }),
    });
    act(() => {
      result.current.remove.mutate(1);
    });
    expect(await screen.findByRole("alert")).toHaveTextContent("Livre introuvable");
  });
});
