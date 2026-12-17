import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  createMaterial,
  createMemoryCatalog,
  type IMaterialCatalog,
  type IMaterialPage,
  type IMaterialQuery,
} from "../../material";
import { useMaterialCatalog } from "./use-material-catalog";

const CATALOG = createMemoryCatalog([
  createMaterial({ id: "noyer", name: "Noyer" }),
  createMaterial({ id: "chene", name: "Chêne" }),
  createMaterial({ id: "erable", name: "Érable" }),
]);

/**
 * Catalogue dont chaque réponse est réglée à la main.
 *
 * @returns Le catalogue et les requêtes reçues, avec leur réponse.
 */
function manualCatalog(): {
  readonly catalog: IMaterialCatalog;
  readonly calls: {
    readonly query: IMaterialQuery | undefined;
    readonly resolve: (page: IMaterialPage) => void;
    readonly reject: (error: unknown) => void;
  }[];
} {
  const calls: {
    query: IMaterialQuery | undefined;
    resolve: (page: IMaterialPage) => void;
    reject: (error: unknown) => void;
  }[] = [];
  return {
    calls,
    catalog: {
      list: (query) =>
        new Promise<IMaterialPage>((resolve, reject) => {
          calls.push({ query, resolve, reject });
        }),
      load: () => Promise.reject(new Error("inutile")),
    },
  };
}

/**
 * Page de test.
 *
 * @param ids - Identifiants des matériaux.
 * @returns La page.
 */
function page(...ids: string[]): IMaterialPage {
  return { items: ids.map((id) => ({ id, name: id, tags: [] })), total: ids.length };
}

describe("useMaterialCatalog", () => {
  it("charge tout de suite la première page", async () => {
    const { result } = renderHook(() => useMaterialCatalog(CATALOG, { limit: 2 }));
    expect(result.current.loading).toBe(true);
    expect(result.current.items).toEqual([]);
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    expect(result.current.items).toHaveLength(2);
    expect(result.current.total).toBe(3);
    expect(result.current.error).toBeUndefined();
  });

  it("attend la fin de la saisie, compare la requête par valeur et ignore une réponse dépassée", async () => {
    vi.useFakeTimers();
    try {
      const { catalog, calls } = manualCatalog();
      const { result, rerender } = renderHook(
        ({ text }: { text: string }) => useMaterialCatalog(catalog, { text }, { debounceMs: 100 }),
        { initialProps: { text: "" } },
      );
      act(() => {
        vi.advanceTimersByTime(0);
      });
      expect(calls).toHaveLength(1);
      rerender({ text: "" });
      rerender({ text: "n" });
      rerender({ text: "no" });
      act(() => {
        vi.advanceTimersByTime(99);
      });
      expect(calls).toHaveLength(1);
      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(calls.map(({ query }) => query)).toEqual([{ text: "" }, { text: "no" }]);
      await act(async () => {
        calls[0]?.resolve(page("ancien"));
        calls[1]?.resolve(page("noyer"));
        await Promise.resolve();
      });
      expect(result.current.items.map(({ id }) => id)).toEqual(["noyer"]);
      expect(result.current.loading).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it("expose l'erreur d'une requête, puis recharge à la demande", async () => {
    const { catalog, calls } = manualCatalog();
    const { result } = renderHook(() => useMaterialCatalog(catalog, {}, { debounceMs: 0 }));
    await waitFor(() => {
      expect(calls).toHaveLength(1);
    });
    await act(async () => {
      calls[0]?.reject("réseau");
      await Promise.resolve();
    });
    expect(result.current.error).toEqual(new Error("réseau"));
    act(() => {
      result.current.reload();
    });
    expect(result.current.loading).toBe(true);
    expect(result.current.error).toBeUndefined();
    await waitFor(() => {
      expect(calls).toHaveLength(2);
    });
    const failure = new TypeError("hors ligne");
    await act(async () => {
      calls[1]?.reject(failure);
      await Promise.resolve();
    });
    expect(result.current.error).toBe(failure);
    act(() => {
      result.current.reload();
    });
    await waitFor(() => {
      expect(calls).toHaveLength(3);
    });
    await act(async () => {
      calls[2]?.resolve(page("chene"));
      await Promise.resolve();
    });
    expect(result.current.error).toBeUndefined();
    expect(result.current.items.map(({ id }) => id)).toEqual(["chene"]);
  });

  it("utilise le délai par défaut et n'applique rien après le démontage", async () => {
    vi.useFakeTimers();
    try {
      const { catalog, calls } = manualCatalog();
      const { rerender, unmount } = renderHook(
        ({ text }: { text: string }) => useMaterialCatalog(catalog, { text }),
        { initialProps: { text: "" } },
      );
      act(() => {
        vi.advanceTimersByTime(0);
      });
      rerender({ text: "x" });
      act(() => {
        vi.advanceTimersByTime(249);
      });
      expect(calls).toHaveLength(1);
      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(calls).toHaveLength(2);
      unmount();
      await act(async () => {
        calls[1]?.reject(new Error("trop tard"));
        await Promise.resolve();
      });
    } finally {
      vi.useRealTimers();
    }
  });

  it("interroge sans requête fournie", async () => {
    const list = vi.spyOn(CATALOG, "list");
    renderHook(() => useMaterialCatalog(CATALOG));
    await waitFor(() => {
      expect(list).toHaveBeenCalledWith({});
    });
  });
});
