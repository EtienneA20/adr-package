import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useLocalStorage } from "./use-local-storage";

describe("useLocalStorage", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it("renvoie la valeur par défaut puis la valeur écrite, en JSON", () => {
    const { result } = renderHook(() => useLocalStorage("livres:vue", "list"));
    expect(result.current[0]).toBe("list");
    act(() => {
      result.current[1]("grid");
    });
    expect(result.current[0]).toBe("grid");
    expect(localStorage.getItem("livres:vue")).toBe('"grid"');
  });

  it("accepte une fonction de la valeur courante et supprime la valeur", () => {
    const { result } = renderHook(() => useLocalStorage("compteur", 0));
    act(() => {
      result.current[1]((current) => current + 1);
    });
    act(() => {
      result.current[1]((current) => current + 1);
    });
    expect(result.current[0]).toBe(2);
    act(() => {
      result.current[2]();
    });
    expect(result.current[0]).toBe(0);
    expect(localStorage.getItem("compteur")).toBeNull();
  });

  it("synchronise les composants qui lisent la même clé", () => {
    const first = renderHook(() => useLocalStorage("theme", "clair"));
    const second = renderHook(() => useLocalStorage("theme", "clair"));
    act(() => {
      first.result.current[1]("sombre");
    });
    expect(second.result.current[0]).toBe("sombre");
  });

  it("suit une modification faite dans un autre onglet", () => {
    const { result } = renderHook(() => useLocalStorage("theme", "clair"));
    act(() => {
      localStorage.setItem("theme", '"sombre"');
      window.dispatchEvent(new StorageEvent("storage", { key: "theme" }));
    });
    expect(result.current[0]).toBe("sombre");
  });

  it("revient à la valeur par défaut pour un contenu illisible ou refusé par parse", () => {
    localStorage.setItem("vue", "{pas du json");
    const illisible = renderHook(() => useLocalStorage("vue", "list"));
    expect(illisible.result.current[0]).toBe("list");
    localStorage.setItem("vue2", '"tableau"');
    const refused = renderHook(() =>
      useLocalStorage<"list" | "grid">("vue2", "list", {
        parse: (value) => {
          if (value !== "list" && value !== "grid") throw new Error("valeur inconnue");
          return value;
        },
      }),
    );
    expect(refused.result.current[0]).toBe("list");
  });

  it("garde la valeur quand le stockage refuse l'écriture", () => {
    const storage = {
      getItem: () => '"a"',
      setItem: () => {
        throw new DOMException("Quota dépassé", "QuotaExceededError");
      },
      removeItem: vi.fn(),
    } as unknown as Storage;
    const { result } = renderHook(() => useLocalStorage("cle", "x", { storage }));
    act(() => {
      result.current[1]("b");
    });
    expect(result.current[0]).toBe("a");
  });

  it("renvoie la valeur par défaut quand le stockage est inaccessible", () => {
    vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
      throw new DOMException("Accès refusé", "SecurityError");
    });
    const { result } = renderHook(() => useLocalStorage("cle", "défaut"));
    expect(result.current[0]).toBe("défaut");
    act(() => {
      result.current[1]("autre");
    });
    expect(result.current[0]).toBe("défaut");
  });

  it("revient à la valeur par défaut quand la lecture échoue", () => {
    const storage = {
      getItem: () => {
        throw new DOMException("Accès refusé", "SecurityError");
      },
    } as unknown as Storage;
    const { result } = renderHook(() => useLocalStorage("cle", 3, { storage }));
    expect(result.current[0]).toBe(3);
  });
});
