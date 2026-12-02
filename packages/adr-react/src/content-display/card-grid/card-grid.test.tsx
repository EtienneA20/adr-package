import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CardGrid } from "./card-grid";

describe("CardGrid", () => {
  it("rend une liste nommée, un élément par carte", () => {
    render(
      <CardGrid label="Livres" minWidth="12rem" sx={{ mt: 1 }}>
        {[<article key="a">Dune</article>, <article key="b">Germinal</article>]}
      </CardGrid>,
    );
    const list = screen.getByRole("list", { name: "Livres" });
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(list).toHaveTextContent("DuneGerminal");
  });

  it("accepte un enfant unique", () => {
    render(
      <CardGrid>
        <article>Seul</article>
      </CardGrid>,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
  });
});
