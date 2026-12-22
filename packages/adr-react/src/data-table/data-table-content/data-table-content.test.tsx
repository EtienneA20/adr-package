import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DataTable } from "../data-table";

const columns = [{ field: "title", header: "Titre" }];
const books = [
  { id: "b1", title: "Germinal" },
  { id: "b2", title: "Dune" },
  { id: "b3", title: "Les Misérables" },
];

describe("TableContent", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("dévoile les lignes une seule fois, au premier affichage", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const classes = (): string[] =>
      screen
        .getAllByRole("row")
        .slice(1)
        .map((row) => row.className);
    const props = { label: "Livres", columns };
    const { rerender } = render(<DataTable {...props} rows={[]} loading />);
    rerender(<DataTable {...props} rows={books} />);
    // Une classe par ligne : le balayage est décalé d'une ligne à l'autre.
    expect(new Set(classes()).size).toBe(3);
    await act(() => vi.advanceTimersByTimeAsync(500));
    expect(new Set(classes()).size).toBe(1);
    const [settled] = classes();
    rerender(<DataTable {...props} rows={[]} />);
    rerender(<DataTable {...props} rows={books} />);
    expect(new Set(classes())).toEqual(new Set([settled]));
  });
});
