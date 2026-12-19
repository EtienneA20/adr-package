import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { TextCommitField } from "./text-commit-field";

describe("TextCommitField", () => {
  it("valide le texte sans espaces autour, à la sortie du champ", async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    render(<TextCommitField label="Nom" value="Dune" onCommit={onCommit} helperText="Titre" />);
    const field = screen.getByRole("textbox", { name: "Nom" });
    await user.clear(field);
    await user.type(field, "  Fondation  ");
    expect(onCommit).not.toHaveBeenCalled();
    await user.tab();
    expect(onCommit).toHaveBeenCalledExactlyOnceWith("Fondation");
    expect(screen.getByText("Titre")).toBeInTheDocument();
  });

  it("valide sur Entrée et rétablit la valeur sur Échap", async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    render(<TextCommitField label="Nom" value="Dune" onCommit={onCommit} />);
    const field = screen.getByRole("textbox", { name: "Nom" });
    await user.type(field, " II{Enter}");
    expect(onCommit).toHaveBeenCalledWith("Dune II");
    await user.type(field, "abc{Escape}");
    expect(field).toHaveValue("Dune");
  });

  it("refuse un texte vide ou inchangé, accepte le vide avec allowEmpty", async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    const { rerender } = render(<TextCommitField label="Nom" value="Dune" onCommit={onCommit} />);
    const field = screen.getByRole("textbox", { name: "Nom" });
    await user.clear(field);
    await user.tab();
    expect(field).toHaveValue("Dune");
    await user.type(field, " {Enter}");
    expect(onCommit).not.toHaveBeenCalled();

    rerender(<TextCommitField label="Nom" value="Dune" onCommit={onCommit} allowEmpty />);
    await user.clear(field);
    await user.tab();
    expect(onCommit).toHaveBeenCalledWith("");
  });

  it("transmet les attributs du champ natif", () => {
    render(
      <TextCommitField
        label="Nom"
        value=""
        onCommit={vi.fn()}
        placeholder="Sans titre"
        disabled
        required
        name="name"
        id="nom"
      />,
    );
    const field = screen.getByRole("textbox", { name: /Nom/ });
    expect(field).toBeDisabled();
    expect(field).toBeRequired();
    expect(field).toHaveAttribute("placeholder", "Sans titre");
    expect(field).toHaveAttribute("name", "name");
    expect(field).toHaveAttribute("id", "nom");
  });
});
