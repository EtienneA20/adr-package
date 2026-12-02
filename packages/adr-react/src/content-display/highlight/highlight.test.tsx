import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Highlight } from "./highlight";

describe("Highlight", () => {
  it("surligne les mots recherchés sans tenir compte de la casse ni des accents", () => {
    const { container } = render(<Highlight text="Les Misérables" query="mise" />);
    expect(container.querySelector("mark")).toHaveTextContent("Misé");
    expect(container).toHaveTextContent("Les Misérables");
  });

  it("n'ajoute aucun surlignage sans correspondance", () => {
    const { container } = render(<Highlight text="Germinal" query="dune" />);
    expect(container.querySelector("mark")).toBeNull();
    expect(screen.getByText("Germinal")).toBeInTheDocument();
  });
});
