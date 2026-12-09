import { describe, expect, it } from "vitest";

import { getRequestId } from "./get-request-id";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe("getRequestId", () => {
  it("reprend l'en-tête x-request-id valide", () => {
    const request = new Request("https://api.test/todos", {
      headers: { "x-request-id": "req-3c9f" },
    });
    expect(getRequestId(request)).toBe("req-3c9f");
  });

  it("génère un UUID sans en-tête, ou si l'en-tête est invalide", () => {
    expect(getRequestId(new Request("https://api.test/todos"))).toMatch(UUID);
    const injected = new Request("https://api.test/todos", {
      headers: { "x-request-id": "faux journal\tniveau=admin" },
    });
    expect(getRequestId(injected)).toMatch(UUID);
    const tooLong = new Request("https://api.test/todos", {
      headers: { "x-request-id": "a".repeat(129) },
    });
    expect(getRequestId(tooLong)).toMatch(UUID);
  });

  it("renvoie le même identifiant pour la même requête", () => {
    const request = new Request("https://api.test/todos");
    expect(getRequestId(request)).toBe(getRequestId(request));
    expect(getRequestId(new Request("https://api.test/todos"))).not.toBe(getRequestId(request));
  });
});
