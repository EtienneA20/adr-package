import { describe, expect, it } from "vitest";

import { notFoundError } from "./not-found-error";

describe("notFoundError", () => {
  it("crée une 404 NOT_FOUND titrée d'après la ressource", () => {
    expect(notFoundError("Tâche").problem).toEqual({
      type: "about:blank",
      title: "Tâche introuvable.",
      status: 404,
      code: "NOT_FOUND",
    });
  });

  it("ajoute le détail fourni", () => {
    expect(notFoundError("Livre", "Aucun livre « b-42 ».").problem.detail).toBe(
      "Aucun livre « b-42 ».",
    );
  });
});
