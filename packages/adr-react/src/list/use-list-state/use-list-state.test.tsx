import { act, render, renderHook, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useListState } from "./use-list-state";

interface IBookFilters {
  q: string;
  status: "all" | "available" | "loaned";
  author: { name: string };
}

const DEFAULTS: IBookFilters = { q: "", status: "all", author: { name: "" } };

/**
 * Rend `useListState` avec la recherche retardée de 300 ms.
 *
 * @returns Le résultat du hook.
 */
function setup() {
  return renderHook(() => useListState({ defaults: DEFAULTS, debounce: { q: 300 } }));
}

/**
 * Barre de filtres de test : un champ de recherche et les filtres appliqués.
 *
 * @returns La barre de filtres.
 */
function BookFilters(): ReactElement {
  const { form, filters, hasActiveFilters, reset } = useListState({
    defaults: DEFAULTS,
    debounce: { q: 300 },
  });
  return (
    <>
      <input aria-label="Rechercher" {...form.register("q")} />
      <p>Recherche appliquée : « {filters.q} »</p>
      {hasActiveFilters ? (
        <button type="button" onClick={reset}>
          Réinitialiser
        </button>
      ) : null}
    </>
  );
}

describe("useListState", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("part des valeurs par défaut, page 1, sans filtre actif", () => {
    const { result } = setup();
    expect(result.current.filters).toEqual(DEFAULTS);
    expect(result.current.page).toBe(1);
    expect(result.current.hasActiveFilters).toBe(false);
    expect(result.current.form.getValues()).toEqual(DEFAULTS);
  });

  it("applique tout de suite un filtre sans délai", () => {
    const { result } = setup();
    act(() => {
      result.current.form.setValue("status", "loaned");
    });
    expect(result.current.filters).toEqual({ ...DEFAULTS, status: "loaned" });
    expect(result.current.hasActiveFilters).toBe(true);
  });

  it("n'applique un filtre retardé qu'après une pause de saisie", () => {
    const { result } = setup();
    act(() => {
      result.current.form.setValue("q", "du");
    });
    act(() => {
      vi.advanceTimersByTime(200);
      result.current.form.setValue("q", "dune");
    });
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(result.current.filters.q).toBe("");
    expect(result.current.hasActiveFilters).toBe(false);
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(result.current.filters.q).toBe("dune");
    expect(result.current.hasActiveFilters).toBe(true);
  });

  it("ne relance pas le délai d'un champ quand un autre change", () => {
    const { result } = setup();
    act(() => {
      result.current.form.setValue("q", "dune");
    });
    act(() => {
      vi.advanceTimersByTime(200);
      result.current.form.setValue("author.name", "Herbert");
    });
    expect(result.current.filters.author.name).toBe("Herbert");
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(result.current.filters.q).toBe("dune");
  });

  it("revient à la page 1 quand les filtres appliqués changent", () => {
    const { result } = setup();
    act(() => {
      result.current.setPage(3);
    });
    expect(result.current.page).toBe(3);
    act(() => {
      result.current.form.setValue("q", "dune");
    });
    expect(result.current.page).toBe(3);
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(result.current.page).toBe(1);
    act(() => {
      result.current.setPage(2);
    });
    expect(result.current.page).toBe(2);
  });

  it("réinitialise le formulaire, les filtres et la page sans attendre", () => {
    const { result } = setup();
    act(() => {
      result.current.form.setValue("status", "available");
      result.current.form.setValue("q", "dune");
      result.current.setPage(4);
    });
    act(() => {
      result.current.reset();
    });
    expect(result.current.form.getValues()).toEqual(DEFAULTS);
    expect(result.current.filters).toEqual(DEFAULTS);
    expect(result.current.page).toBe(1);
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(result.current.filters).toEqual(DEFAULTS);
  });

  it("revient à la page 1 après reset même si les filtres n'avaient pas changé", () => {
    const { result } = setup();
    act(() => {
      result.current.setPage(5);
    });
    act(() => {
      result.current.reset();
    });
    expect(result.current.page).toBe(1);
  });

  it("applique tout sans délai quand debounce est absent", () => {
    const { result } = renderHook(() => useListState({ defaults: DEFAULTS }));
    act(() => {
      result.current.form.setValue("q", "dune");
    });
    expect(result.current.filters.q).toBe("dune");
  });

  it("suit la saisie dans un vrai champ", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) });
    render(<BookFilters />);
    await user.type(screen.getByRole("textbox", { name: "Rechercher" }), "dune");
    expect(screen.getByText("Recherche appliquée : « »")).toBeInTheDocument();
    await act(() => vi.advanceTimersByTimeAsync(300));
    expect(screen.getByText("Recherche appliquée : « dune »")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Réinitialiser" }));
    expect(screen.getByRole("textbox", { name: "Rechercher" })).toHaveValue("");
    expect(screen.getByText("Recherche appliquée : « »")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Réinitialiser" })).not.toBeInTheDocument();
  });
});
