import { describe, expect, it } from "vitest";

import { httpQueryKey } from "./http-query-key";

describe("httpQueryKey", () => {
  it("découpe l'URL en segments", () => {
    expect(httpQueryKey("/livres/42")).toEqual(["http", "livres", "42"]);
    expect(httpQueryKey("livres/")).toEqual(["http", "livres"]);
  });

  it("ajoute les paramètres et ignore la partie après ?", () => {
    expect(httpQueryKey("/livres?page=2", { page: 2 })).toEqual(["http", "livres", { page: 2 }]);
  });

  it("renvoie la racine pour une URL vide", () => {
    expect(httpQueryKey("")).toEqual(["http"]);
  });
});
