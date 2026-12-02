import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EmptyState } from "./empty-state";

describe("EmptyState", () => {
  it("affiche le message, l'explication, l'icône décorative et l'action", () => {
    render(
      <EmptyState
        title="Aucun livre"
        description="Ajoutez votre premier livre."
        icon={<span>📚</span>}
        action={<button type="button">Ajouter un livre</button>}
        sx={{ mt: 2 }}
      />,
    );
    expect(screen.getByText("Aucun livre")).toBeInTheDocument();
    expect(screen.getByText("Ajoutez votre premier livre.")).toBeInTheDocument();
    expect(screen.getByText("📚").parentElement).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("button", { name: "Ajouter un livre" })).toBeInTheDocument();
  });

  it("se limite au titre sans les autres contenus", () => {
    const { container } = render(<EmptyState title="Vide" />);
    expect(container).toHaveTextContent(/^Vide$/);
  });
});
