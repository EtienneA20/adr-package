import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { PanelFold, PanelSection } from "./panel-section";

describe("PanelSection", () => {
  it("rend seul une carte titrée, avec les styles de l'application", () => {
    render(
      <PanelSection title="Cotes" actions={<button type="button">Ajouter</button>} sx={{ p: 7 }}>
        Contenu
      </PanelSection>,
    );
    const region = screen.getByRole("region", { name: "Cotes" });
    expect(region).toHaveTextContent("Contenu");
    expect(region).toHaveStyle({ padding: "56px" });
    expect(screen.queryByRole("button", { name: "Cotes" })).toBeNull();
    expect(screen.getByRole("button", { name: "Ajouter" })).toBeInTheDocument();
  });

  it("se replie et s'ouvre dans un PanelFold", async () => {
    const user = userEvent.setup();
    render(
      <PanelFold open={false}>
        <PanelSection title="Grille" actions={<button type="button">Ajouter</button>}>
          Contenu
        </PanelSection>
      </PanelFold>,
    );
    const title = screen.getByRole("button", { name: "Grille" });
    expect(title).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Contenu")).toBeNull();
    expect(screen.queryByRole("button", { name: "Ajouter" })).toBeNull();
    await user.click(title);
    expect(title).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("region", { name: "Grille" })).toHaveTextContent("Contenu");
    expect(screen.getByRole("button", { name: "Ajouter" })).toBeInTheDocument();
  });

  it("part ouvert si le PanelFold l'est", () => {
    render(
      <PanelFold open>
        <PanelSection title="Pièces">Contenu</PanelSection>
      </PanelFold>,
    );
    expect(screen.getByText("Contenu")).toBeInTheDocument();
  });
});
