import { renderHook } from "@testing-library/react";
import type * as navigation from "next/navigation";
import { ReadonlyURLSearchParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useNextUrlAdapter } from "./use-next-url-adapter";

vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof navigation>()),
  useSearchParams: vi.fn(),
  usePathname: vi.fn(),
  useRouter: vi.fn(),
}));

// Seules `push` et `replace` sont utilisées par l'adaptateur.
const router = { push: vi.fn(), replace: vi.fn() };

/**
 * Simule l'URL courante de l'App Router.
 *
 * @param search - Paramètres d'URL, sans `?`.
 */
function setUrl(search: string): void {
  vi.mocked(useSearchParams).mockReturnValue(
    new ReadonlyURLSearchParams(new URLSearchParams(search)),
  );
}

describe("useNextUrlAdapter", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(usePathname).mockReturnValue("/livres");
    vi.mocked(useRouter).mockReturnValue(router as unknown as ReturnType<typeof useRouter>);
    setUrl("");
  });

  it("lit les paramètres de l'URL courante, décodés", () => {
    setUrl("page=2&q=le%20rouge&sort=%5B%5D");
    const { result } = renderHook(() => useNextUrlAdapter());
    expect(result.current.params).toEqual({ page: "2", q: "le rouge", sort: "[]" });
  });

  it("ajoute une entrée d'historique sans remonter en haut de la page", () => {
    const { result } = renderHook(() => useNextUrlAdapter());
    result.current.navigate({ q: "le rouge", page: "2" }, { replace: false });
    expect(router.push).toHaveBeenCalledWith("/livres?q=le+rouge&page=2", { scroll: false });
    expect(router.replace).not.toHaveBeenCalled();
  });

  it("remplace l'entrée d'historique avec replace", () => {
    const { result } = renderHook(() => useNextUrlAdapter());
    result.current.navigate({ page: "3" }, { replace: true });
    expect(router.replace).toHaveBeenCalledWith("/livres?page=3", { scroll: false });
    expect(router.push).not.toHaveBeenCalled();
  });

  it("navigue vers le chemin seul quand il n'y a plus de paramètre", () => {
    setUrl("page=2");
    const { result } = renderHook(() => useNextUrlAdapter());
    result.current.navigate({}, { replace: false });
    expect(router.push).toHaveBeenCalledWith("/livres", { scroll: false });
  });

  it("garde la même référence tant que l'URL ne change pas", () => {
    setUrl("page=2");
    const { result, rerender } = renderHook(() => useNextUrlAdapter());
    const first = result.current;
    setUrl("page=2");
    rerender();
    expect(result.current).toBe(first);
    setUrl("page=3");
    rerender();
    expect(result.current).not.toBe(first);
    expect(result.current.params).toEqual({ page: "3" });
  });
});
