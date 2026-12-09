import { describe, expect, it } from "vitest";
import { z } from "zod";

import { toApiErrorIssues } from "./to-api-error-issues";

describe("toApiErrorIssues", () => {
  it("joint le chemin par des points et garde le message et le code zod", () => {
    const result = z
      .object({ items: z.array(z.object({ title: z.string().max(3, "Trop long.") })) })
      .safeParse({ items: [{ title: "Germinal" }] });
    expect(result.success).toBe(false);
    expect(toApiErrorIssues(result.error?.issues ?? [])).toEqual([
      { path: "items.0.title", message: "Trop long.", code: "too_big" },
    ]);
  });

  it("préfère le code métier de params.code et lit les segments Standard Schema", () => {
    const issue = {
      message: "Taille de page trop grande.",
      path: [{ key: "pageSize" }],
      code: "custom",
      params: { code: "QUERY_LIMIT_EXCEEDED" },
    };
    expect(toApiErrorIssues([issue])).toEqual([
      { path: "pageSize", message: "Taille de page trop grande.", code: "QUERY_LIMIT_EXCEEDED" },
    ]);
  });

  it("renvoie un chemin vide pour l'objet entier et omet un code absent", () => {
    expect(toApiErrorIssues([{ message: "Objet attendu." }])).toEqual([
      { path: "", message: "Objet attendu." },
    ]);
    expect(toApiErrorIssues([{ message: "Clé symbole.", path: [Symbol("clé")] }])).toEqual([
      { path: "clé", message: "Clé symbole." },
    ]);
  });
});
