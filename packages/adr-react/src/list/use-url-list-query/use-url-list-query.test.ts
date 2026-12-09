import { defineListQuery } from "@etiennea20/adr-misc/contract";
import { act, renderHook } from "@testing-library/react";
import { describe, expect, expectTypeOf, it, vi } from "vitest";
import { ZodError } from "zod";

import type { IUrlAdapter } from "../url-adapter";
import { useMemoryUrlAdapter } from "../use-memory-url-adapter";
import { useUrlListQuery } from "./use-url-list-query";

const bookListQuery = defineListQuery({
  fields: {
    title: { type: "string", sort: true, filter: true, search: true },
    year: { type: "number", sort: true },
  },
  defaults: { pageSize: 20, sort: [{ field: "title", direction: "asc" }] },
});

const DEFAULT_QUERY = {
  page: 1,
  pageSize: 20,
  sort: [{ field: "title", direction: "asc" }],
  withTotal: true,
};

/**
 * Rend `useUrlListQuery` avec un adaptateur en mémoire.
 *
 * @param initial - Paramètres d'URL de départ.
 * @returns Le résultat du hook : requête, mise à jour et adaptateur.
 */
function setup(initial: Record<string, string> = {}) {
  return renderHook(() => {
    const adapter = useMemoryUrlAdapter(initial);
    const [query, setQuery] = useUrlListQuery(bookListQuery, adapter);
    return { query, setQuery, params: adapter.params };
  });
}

describe("useUrlListQuery", () => {
  it("applique les valeurs par défaut du contrat à une URL vide", () => {
    const { result } = setup();
    expect(result.current.query).toEqual(DEFAULT_QUERY);
    expectTypeOf(result.current.query.sort[0]?.field).toEqualTypeOf<"title" | "year" | undefined>();
  });

  it("lit et valide les paramètres d'URL encodés comme l'API", () => {
    const { result } = setup({
      page: "3",
      q: "123",
      sort: '[{"field":"year","direction":"desc"}]',
      filter: '{"field":"title","op":"contains","value":"du"}',
    });
    expect(result.current.query).toEqual({
      ...DEFAULT_QUERY,
      page: 3,
      q: "123",
      sort: [{ field: "year", direction: "desc" }],
      filter: { field: "title", op: "contains", value: "du" },
    });
  });

  it("donne la requête par défaut quand l'URL est invalide", () => {
    const { result } = setup({ page: "0", sort: '[{"field":"inconnu","direction":"asc"}]' });
    expect(result.current.query).toEqual(DEFAULT_QUERY);
  });

  it("écrit la requête sans ses valeurs par défaut et garde les autres paramètres", () => {
    const { result } = setup({ onglet: "stock", page: "4" });
    act(() => {
      result.current.setQuery({ ...result.current.query, page: 2, q: "  dune " });
    });
    expect(result.current.params).toEqual({ onglet: "stock", page: "2", q: "dune" });
    expect(result.current.query).toEqual({ ...DEFAULT_QUERY, page: 2, q: "dune" });
    act(() => {
      result.current.setQuery({
        sort: [{ field: "year", direction: "desc" }],
        pageSize: 50,
        withTotal: false,
      });
    });
    expect(result.current.params).toEqual({
      onglet: "stock",
      sort: '[{"field":"year","direction":"desc"}]',
      pageSize: "50",
      withTotal: "false",
    });
    act(() => {
      result.current.setQuery({});
    });
    expect(result.current.params).toEqual({ onglet: "stock" });
  });

  it("transmet l'option replace à l'adaptateur", () => {
    const navigate = vi.fn<IUrlAdapter["navigate"]>();
    const adapter: IUrlAdapter = { params: {}, navigate };
    const push = renderHook(() => useUrlListQuery(bookListQuery, adapter));
    push.result.current[1]({ page: 2 });
    expect(navigate).toHaveBeenLastCalledWith({ page: "2" }, { replace: false });
    const replace = renderHook(() => useUrlListQuery(bookListQuery, adapter, { replace: true }));
    replace.result.current[1]({ page: 3 });
    expect(navigate).toHaveBeenLastCalledWith({ page: "3" }, { replace: true });
  });

  it("garde la même requête tant que les paramètres ne changent pas", () => {
    const { result, rerender } = setup({ page: "2" });
    const first = result.current.query;
    rerender();
    expect(result.current.query).toBe(first);
  });

  it("lève l'erreur du contrat pour une requête invalide, sans naviguer", () => {
    const navigate = vi.fn<IUrlAdapter["navigate"]>();
    const { result } = renderHook(() => useUrlListQuery(bookListQuery, { params: {}, navigate }));
    expect(() => {
      result.current[1]({ page: 0 });
    }).toThrow(ZodError);
    expect(navigate).not.toHaveBeenCalled();
  });
});
