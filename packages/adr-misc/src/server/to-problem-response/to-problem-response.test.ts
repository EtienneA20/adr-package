import { describe, expect, it } from "vitest";

import { ApiRequestError } from "../../contract";
import { notFoundError } from "../not-found-error";
import { toProblemResponse } from "./to-problem-response";

describe("toProblemResponse", () => {
  it("renvoie le problème d'une ApiRequestError avec instance et identifiant de la requête", async () => {
    const request = new Request("https://api.test/todos/42?vue=complete", {
      headers: { "x-request-id": "req-1" },
    });
    const response = toProblemResponse(notFoundError("Tâche"), { request });
    expect(response.status).toBe(404);
    expect(response.headers.get("content-type")).toBe("application/problem+json");
    expect(response.headers.get("x-request-id")).toBe("req-1");
    expect(await response.json()).toEqual({
      type: "about:blank",
      title: "Tâche introuvable.",
      status: 404,
      code: "NOT_FOUND",
      instance: "/todos/42",
      requestId: "req-1",
    });
  });

  it("masque une erreur inattendue en 500 INTERNAL_ERROR", async () => {
    const response = toProblemResponse(new Error("mot de passe de la base : secret"), {
      requestId: "req-2",
    });
    expect(response.status).toBe(500);
    const body = await response.json();
    expect(body).toEqual({
      type: "about:blank",
      title: "Erreur inattendue du serveur",
      status: 500,
      code: "INTERNAL_ERROR",
      requestId: "req-2",
    });
    expect(JSON.stringify(body)).not.toContain("secret");
  });

  it("garde l'identifiant et l'instance du problème sans requête ni option", async () => {
    const error = new ApiRequestError({
      type: "about:blank",
      title: "Conflit",
      status: 409,
      code: "CONFLICT",
      requestId: "req-amont",
      instance: "/livres",
    });
    const response = toProblemResponse(error);
    expect(response.headers.get("x-request-id")).toBe("req-amont");
    expect(await response.json()).toMatchObject({ instance: "/livres", requestId: "req-amont" });
    const bare = toProblemResponse(new Error("x"));
    expect(bare.headers.get("x-request-id")).toBeNull();
  });
});
