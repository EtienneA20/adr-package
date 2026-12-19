import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TitledSection } from "./titled-section";

describe("TitledSection", () => {
  it("est une région nommée par son titre de niveau 2", () => {
    render(
      <TitledSection
        title="Emprunts en cours"
        description="3 livres"
        actions={<button type="button">Tout rendre</button>}
      >
        <p>Dune</p>
      </TitledSection>,
    );
    const region = screen.getByRole("region", { name: "Emprunts en cours" });
    expect(
      within(region).getByRole("heading", { level: 2, name: "Emprunts en cours" }),
    ).toBeInTheDocument();
    expect(within(region).getByText("3 livres")).toBeInTheDocument();
    expect(within(region).getByRole("button", { name: "Tout rendre" })).toBeInTheDocument();
    expect(within(region).getByText("Dune")).toBeInTheDocument();
  });

  it("règle le niveau du titre et l'identifiant", () => {
    render(<TitledSection title="Calques" headingLevel={4} size="small" id="calques" />);
    const region = screen.getByRole("region", { name: "Calques" });
    expect(region).toHaveAttribute("id", "calques");
    expect(screen.getByRole("heading", { level: 4, name: "Calques" })).toBeInTheDocument();
  });

  it("dessine une carte bordée par défaut et rien en variante plain", () => {
    const { rerender } = render(<TitledSection title="Bloc" />);
    expect(getComputedStyle(screen.getByRole("region", { name: "Bloc" })).borderStyle).toBe(
      "solid",
    );
    rerender(<TitledSection title="Bloc" variant="plain" sx={{ mt: 1 }} />);
    expect(getComputedStyle(screen.getByRole("region", { name: "Bloc" })).borderStyle).not.toBe(
      "solid",
    );
  });
});
