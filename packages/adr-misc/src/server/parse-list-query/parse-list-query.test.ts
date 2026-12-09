import { describe, expect, it } from "vitest";

import { defineListQuery, toListQuerySearchParams } from "../../contract";
import { ListQueryConfigError } from "../../criteria";
import { parseListQuery } from "./parse-list-query";

const todoListQuery = defineListQuery({
  fields: {
    title: { type: "string", filter: true, sort: true, search: true },
    projectName: { type: "string", filter: true, sort: true },
    done: { type: "boolean", filter: true },
  },
  defaults: { sort: [{ field: "title", direction: "asc" }], pageSize: 20 },
});

const query = {
  page: 2,
  pageSize: 10,
  sort: [{ field: "projectName", direction: "desc" }],
  filter: { field: "done", op: "eq", value: false },
} as const;

describe("parseListQuery", () => {
  it("lit les paramètres d'URL produits par toListQuerySearchParams (aller-retour)", () => {
    const params = new URLSearchParams(toListQuerySearchParams(query));
    const criteria = parseListQuery(todoListQuery, params, {
      columns: { projectName: "project.name" },
    });
    expect(criteria).toMatchObject({
      page: 2,
      pageSize: 10,
      skip: 10,
      take: 11,
      orderBy: [{ path: "project.name", direction: "desc" }],
      where: { path: "done", op: "eq", value: false },
    });
  });

  it("accepte une requête, une URL ou un corps déjà lu", () => {
    const search = new URLSearchParams(toListQuerySearchParams(query)).toString();
    const url = `https://api.test/todos?${search}`;
    const expected = parseListQuery(todoListQuery, new URLSearchParams(search));
    expect(parseListQuery(todoListQuery, new Request(url))).toEqual(expected);
    expect(parseListQuery(todoListQuery, new URL(url))).toEqual(expected);
    expect(parseListQuery(todoListQuery, query)).toEqual(expected);
  });

  it("applique les valeurs par défaut du contrat sans paramètre", () => {
    expect(parseListQuery(todoListQuery, new Request("https://api.test/todos"))).toMatchObject({
      page: 1,
      pageSize: 20,
      orderBy: [{ path: "title", direction: "asc" }],
    });
  });

  it("lève une 400 INVALID_QUERY pour un champ hors liste blanche", () => {
    const params = new URLSearchParams(
      toListQuerySearchParams({ sort: [{ field: "secret", direction: "asc" }] }),
    );
    expect(() => parseListQuery(todoListQuery, params)).toThrow(
      expect.objectContaining({ status: 400, code: "INVALID_QUERY" }),
    );
  });

  it("lève une 400 QUERY_LIMIT_EXCEEDED au-delà d'une limite du contrat", () => {
    const params = new URLSearchParams({ q: "a".repeat(5000) });
    expect(() => parseListQuery(todoListQuery, params)).toThrow(
      expect.objectContaining({ code: "QUERY_LIMIT_EXCEEDED" }),
    );
  });

  it("lève ListQueryConfigError pour une colonne hors contrat", () => {
    expect(() => parseListQuery(todoListQuery, {}, { columns: { inconnu: "x" } as never })).toThrow(
      ListQueryConfigError,
    );
  });
});
