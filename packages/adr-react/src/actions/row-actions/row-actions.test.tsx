import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ERowActionKind } from "../row-action-kind";
import { RowActions } from "./row-actions";

describe("RowActions", () => {
  it("nomme chaque bouton avec l'élément de la ligne et appelle son action", async () => {
    const user = userEvent.setup();
    const edit = vi.fn();
    const remove = vi.fn();
    render(
      <RowActions
        itemName="Dune"
        actions={[
          { kind: ERowActionKind.EDIT, label: "Modifier", onClick: edit },
          { kind: ERowActionKind.DELETE, label: "Supprimer", onClick: remove },
        ]}
      />,
    );
    expect(screen.getByRole("group", { name: "Actions « Dune »" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Modifier « Dune »" }));
    expect(edit).toHaveBeenCalledOnce();
    const deleteButton = screen.getByRole("button", { name: "Supprimer « Dune »" });
    expect(deleteButton).toHaveClass("MuiIconButton-colorError");
    await user.click(deleteButton);
    expect(remove).toHaveBeenCalledOnce();
  });

  it("affiche le nom de l'action en infobulle", async () => {
    const user = userEvent.setup();
    render(
      <RowActions
        itemName="Dune"
        actions={[{ kind: ERowActionKind.VIEW, label: "Voir", onClick: vi.fn() }]}
      />,
    );
    await user.hover(screen.getByRole("button", { name: "Voir « Dune »" }));
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Voir");
  });

  it("masque, désactive et accepte une icône personnalisée ou aucune icône", () => {
    render(
      <RowActions
        itemName="Dune"
        actions={[
          { kind: ERowActionKind.DUPLICATE, label: "Dupliquer", onClick: vi.fn(), disabled: true },
          { label: "Archiver", onClick: vi.fn(), hidden: true },
          { label: "Prêter", icon: <svg data-testid="pret" />, onClick: vi.fn() },
          { label: "Exporter", onClick: vi.fn() },
        ]}
      />,
    );
    expect(screen.getByRole("button", { name: "Dupliquer « Dune »" })).toBeDisabled();
    expect(screen.queryByRole("button", { name: /Archiver/ })).not.toBeInTheDocument();
    expect(screen.getByTestId("pret")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Exporter « Dune »" })).toHaveTextContent("Exporter");
  });

  it("désactive toutes les actions et accepte un format de nom", () => {
    render(
      <RowActions
        itemName="Dune"
        disabled
        formatLabel={(label, item) => `${label} ${item}`}
        actions={[
          { kind: ERowActionKind.EDIT, label: "Edit", onClick: vi.fn() },
          { label: "Export", onClick: vi.fn() },
        ]}
      />,
    );
    expect(screen.getByRole("button", { name: "Edit Dune" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Export Dune" })).toBeDisabled();
  });
});
