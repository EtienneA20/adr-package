import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createTestHttp } from "../test-http";
import { useHttpGetList } from "./use-http-get-list";

const page = (items: string[], number: number) => ({
  items,
  page: number,
  pageSize: 2,
  hasNextPage: number === 1,
});

describe("useHttpGetList", () => {
  it("envoie la requête de liste dans l'URL, un paramètre par clé", async () => {
    const http = createTestHttp(() => ({ data: page(["Germinal", "Dune"], 1) }));
    const query = { q: "dune", page: 1, sort: [{ field: "title", direction: "asc" }] };
    const { result } = renderHook(() => useHttpGetList<string>("/livres", query), {
      wrapper: http.wrapper,
    });
    await waitFor(() => {
      expect(result.current.data?.items).toEqual(["Germinal", "Dune"]);
    });
    expect(http.requests[0]).toMatchObject({
      method: "get",
      url: "/livres",
      params: { q: "dune", page: "1", sort: '[{"field":"title","direction":"asc"}]' },
    });
  });

  it("envoie la requête dans le corps de POST /search avec method post", async () => {
    const http = createTestHttp(() => ({ data: page([], 1) }));
    const query = { filter: { field: "title", op: "contains", value: "a" } };
    const { result } = renderHook(() => useHttpGetList("/livres", query, { method: "post" }), {
      wrapper: http.wrapper,
    });
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(http.requests[0]).toMatchObject({ method: "post", url: "/livres/search", data: query });
  });

  it("garde la page précédente pendant le chargement de la suivante", async () => {
    const http = createTestHttp((request) => {
      const number = Number((request.params as { page: string }).page);
      return { data: page([`page ${String(number)}`], number) };
    });
    const { result, rerender } = renderHook(
      ({ query }) => useHttpGetList<string>("/livres", query),
      { wrapper: http.wrapper, initialProps: { query: { page: 1 } } },
    );
    await waitFor(() => {
      expect(result.current.data?.items).toEqual(["page 1"]);
    });
    rerender({ query: { page: 2 } });
    expect(result.current.data?.items).toEqual(["page 1"]);
    expect(result.current.isPlaceholderData).toBe(true);
    await waitFor(() => {
      expect(result.current.data?.items).toEqual(["page 2"]);
    });
  });

  it("attend tant que la requête est absente", () => {
    const http = createTestHttp(() => ({ data: page([], 1) }));
    renderHook(() => useHttpGetList("/livres", null), { wrapper: http.wrapper });
    expect(http.requests).toHaveLength(0);
  });
});
