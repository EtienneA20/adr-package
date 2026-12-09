import { describe, expect, it, vi } from "vitest";

import { notFoundError } from "../not-found-error";
import { withApiHandler } from "./with-api-handler";

/** Console du test, absente des types de la lib ES2022. */
const testConsole = (globalThis as unknown as { console: { error: (...data: unknown[]) => void } })
  .console;

interface IRouteContext {
  params: Promise<{ id: string }>;
}

const context: IRouteContext = { params: Promise.resolve({ id: "42" }) };

describe("withApiHandler", () => {
  it("renvoie la réponse de la route avec l'identifiant de corrélation", async () => {
    const route = withApiHandler(async (_request: Request, { params }: IRouteContext) =>
      Response.json({ id: (await params).id }),
    );
    const response = await route(
      new Request("https://api.test/todos/42", { headers: { "x-request-id": "req-9" } }),
      context,
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("x-request-id")).toBe("req-9");
    expect(await response.json()).toEqual({ id: "42" });
  });

  it("garde l'identifiant déjà posé par la route", async () => {
    const route = withApiHandler(
      () => new Response(null, { status: 204, headers: { "x-request-id": "amont" } }),
    );
    const response = await route(new Request("https://api.test/ping"), undefined);
    expect(response.headers.get("x-request-id")).toBe("amont");
  });

  it("renvoie une réponse aux en-têtes immuables telle quelle", async () => {
    const frozen = Response.redirect("https://exemple.fr/", 302);
    const route = withApiHandler(() => frozen);
    expect(await route(new Request("https://api.test/aller"), undefined)).toBe(frozen);
  });

  it("convertit une ApiRequestError sans la signaler comme inattendue", async () => {
    const onUnexpectedError = vi.fn();
    const route = withApiHandler(
      () => {
        throw notFoundError("Tâche");
      },
      { onUnexpectedError },
    );
    const response = await route(new Request("https://api.test/todos/7"), undefined);
    expect(response.status).toBe(404);
    expect(await response.json()).toMatchObject({ code: "NOT_FOUND", instance: "/todos/7" });
    expect(onUnexpectedError).not.toHaveBeenCalled();
  });

  it("signale puis masque une erreur inattendue", async () => {
    const onUnexpectedError = vi.fn();
    const failure = new Error("base indisponible");
    const route = withApiHandler(() => Promise.reject(failure), { onUnexpectedError });
    const request = new Request("https://api.test/todos", { headers: { "x-request-id": "req-5" } });
    const response = await route(request, undefined);
    expect(response.status).toBe(500);
    expect(await response.json()).toMatchObject({ code: "INTERNAL_ERROR", requestId: "req-5" });
    expect(onUnexpectedError).toHaveBeenCalledWith(failure, { request, requestId: "req-5" });
  });

  it("journalise par défaut avec console.error", async () => {
    const error = vi.spyOn(testConsole, "error").mockImplementation(() => undefined);
    const route = withApiHandler(() => {
      throw new TypeError("bug");
    });
    await route(
      new Request("https://api.test/x", { headers: { "x-request-id": "req-6" } }),
      undefined,
    );
    expect(error).toHaveBeenCalledWith("[req-6] Erreur inattendue", expect.any(TypeError));
    error.mockRestore();
  });
});
