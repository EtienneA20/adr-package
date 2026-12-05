import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { AsyncContent } from "./async-content";

describe("AsyncContent", () => {
  it("affiche le chargement, puis le contenu", () => {
    const { rerender } = render(
      <AsyncContent loading error={null}>
        <p>Les livres</p>
      </AsyncContent>,
    );
    expect(screen.getByRole("status")).toBeInTheDocument();
    rerender(
      <AsyncContent loading={false} error={null}>
        <p>Les livres</p>
      </AsyncContent>,
    );
    expect(screen.getByText("Les livres")).toBeInTheDocument();
  });

  it("affiche l'erreur avec un nouvel essai, même pendant un chargement", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(
      <AsyncContent
        loading
        error={new Error("réseau")}
        errorTitle="Impossible de charger les livres"
        onRetry={onRetry}
      >
        <p>Les livres</p>
      </AsyncContent>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Impossible de charger les livres");
    await user.click(screen.getByRole("button", { name: "Réessayer" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("affiche l'état vide", () => {
    const { rerender } = render(
      <AsyncContent
        loading={false}
        error={undefined}
        empty
        emptyTitle="Aucun livre"
        emptyDescription="Ajoutez-en un."
        emptyAction={<button type="button">Ajouter</button>}
      >
        <p>Les livres</p>
      </AsyncContent>,
    );
    expect(screen.getByText("Aucun livre")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ajouter" })).toBeInTheDocument();
    rerender(
      <AsyncContent loading={false} error={null} empty>
        <p>Les livres</p>
      </AsyncContent>,
    );
    expect(screen.getByText("Aucun élément")).toBeInTheDocument();
  });
});
