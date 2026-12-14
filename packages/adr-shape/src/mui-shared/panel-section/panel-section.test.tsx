import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PanelSection } from "./panel-section";

describe("PanelSection", () => {
  it("est une région nommée par son titre, avec ses actions", () => {
    render(
      <PanelSection title="Cotes" actions={<button type="button">Ajouter</button>}>
        <p>Contenu</p>
      </PanelSection>,
    );
    const region = screen.getByRole("region", { name: "Cotes" });
    expect(region).toContainElement(screen.getByRole("heading", { level: 2, name: "Cotes" }));
    expect(region).toContainElement(screen.getByRole("button", { name: "Ajouter" }));
    expect(region).toHaveTextContent("Contenu");
  });
});
