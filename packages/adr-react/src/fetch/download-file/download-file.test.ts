import { isApiRequestError } from "@etiennea20/adr-misc/contract";
import { AxiosError, AxiosHeaders, type AxiosResponse } from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { downloadFile } from "./download-file";

/**
 * Crée une réponse Axios de fichier.
 *
 * @param headers - En-têtes.
 * @returns La réponse.
 */
function fileResponse(headers: Record<string, string>): AxiosResponse<Blob> {
  const config = { headers: new AxiosHeaders() };
  return {
    status: 200,
    statusText: "",
    data: new Blob(["a;b"]),
    headers: new AxiosHeaders(headers),
    config,
  };
}

describe("downloadFile", () => {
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
    Reflect.deleteProperty(URL, "createObjectURL");
    Reflect.deleteProperty(URL, "revokeObjectURL");
  });

  it("enregistre le fichier sous le nom de Content-Disposition (filename* en priorité)", async () => {
    const name = await downloadFile(() =>
      Promise.resolve(
        fileResponse({
          "content-disposition": `attachment; filename="livres.csv"; filename*=UTF-8''livres%20%C3%A9t%C3%A9.csv`,
        }),
      ),
    );
    expect(name).toBe("livres été.csv");
    expect(saved).toEqual(["livres été.csv"]);
  });

  it("utilise le nom de repli sans en-tête", async () => {
    await expect(
      downloadFile(() => Promise.resolve(fileResponse({})), { fallbackFileName: "prets.xlsx" }),
    ).resolves.toBe("prets.xlsx");
    await expect(downloadFile(() => Promise.resolve(fileResponse({})))).resolves.toBe("export");
  });

  it("rejette une ApiRequestError lue dans un corps Blob (export trop volumineux)", async () => {
    const config = { headers: new AxiosHeaders() };
    const body = new Blob([
      JSON.stringify({
        type: "about:blank",
        title: "Export trop volumineux",
        status: 400,
        code: "EXPORT_LIMIT_EXCEEDED",
        requestId: "req-9",
      }),
    ]);
    const response = {
      status: 400,
      statusText: "",
      data: body,
      headers: new AxiosHeaders(),
      config,
    } as AxiosResponse;
    const failure = new AxiosError("Request failed", "ERR_BAD_REQUEST", config, {}, response);
    const error: unknown = await downloadFile(() => Promise.reject(failure)).catch(
      (caught: unknown) => caught,
    );
    expect(isApiRequestError(error) && error.code).toBe("EXPORT_LIMIT_EXCEEDED");
    expect(saved).toEqual([]);
  });
});
