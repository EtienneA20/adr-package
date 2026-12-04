import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createTestHttp } from "../test-http";
import { useHttpDownload } from "./use-http-download";

describe("useHttpDownload", () => {
  let saved: string[] = [];

  beforeEach(() => {
    saved = [];
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: () => "blob:fichier",
    });
    Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: () => undefined });
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      saved.push(this.download);
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("télécharge l'export avec ses paramètres et renvoie le nom du fichier", async () => {
    const http = createTestHttp(() => ({
      data: new Blob(["titre"]),
      headers: { "content-disposition": "attachment; filename*=UTF-8''livres-%C3%A9t%C3%A9.csv" },
    }));
    const { result } = renderHook(() => useHttpDownload("/livres/export"), {
      wrapper: http.wrapper,
    });
    let fileName = "";
    await act(async () => {
      fileName = await result.current.mutateAsync({ format: "csv" });
    });
    expect(fileName).toBe("livres-été.csv");
    expect(saved).toEqual(["livres-été.csv"]);
    expect(http.requests[0]).toMatchObject({ url: "/livres/export", params: { format: "csv" } });
  });

  it("expose l'erreur de dépassement de limite au format d'API", async () => {
    const http = createTestHttp(() => ({
      status: 400,
      data: new Blob([
        JSON.stringify({
          type: "about:blank",
          title: "Requête invalide",
          status: 400,
          code: "EXPORT_LIMIT_EXCEEDED",
        }),
      ]),
    }));
    const { result } = renderHook(() => useHttpDownload("/livres/export"), {
      wrapper: http.wrapper,
    });
    act(() => {
      result.current.mutate(undefined);
    });
    await waitFor(() => {
      expect(result.current.error).toMatchObject({ code: "EXPORT_LIMIT_EXCEEDED" });
    });
  });
});
