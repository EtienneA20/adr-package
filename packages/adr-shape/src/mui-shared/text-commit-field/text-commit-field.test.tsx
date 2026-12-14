import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { TextCommitField } from "./text-commit-field";

/**
 * Rend un champ texte.
 *
 * @returns Le champ, l'utilisateur et le rappel de validation.
 */
function setup() {
  const onCommit = vi.fn();
  const user = userEvent.setup();
  render(<TextCommitField label="Nom" value="Socle" onCommit={onCommit} />);
  return { field: screen.getByRole("textbox", { name: "Nom" }), user, onCommit };
}

describe("TextCommitField", () => {
  it("valide le texte sans espaces autour, sur Entrée ou à la sortie", async () => {
    const { field, user, onCommit } = setup();
    await user.clear(field);
    await user.type(field, "  Plateau {Enter}");
    expect(onCommit).toHaveBeenCalledExactlyOnceWith("Plateau");
    await user.type(field, "x");
    await user.tab();
    expect(onCommit).toHaveBeenLastCalledWith("Soclex");
  });

  it("refuse un texte vide ou inchangé, Échap rétablit", async () => {
    const { field, user, onCommit } = setup();
    await user.clear(field);
    await user.tab();
    await user.click(field);
    await user.keyboard("{Enter}");
    await user.type(field, "2{Escape}");
    expect(field).toHaveValue("Socle");
    await user.tab();
    expect(onCommit).not.toHaveBeenCalled();
  });
});
