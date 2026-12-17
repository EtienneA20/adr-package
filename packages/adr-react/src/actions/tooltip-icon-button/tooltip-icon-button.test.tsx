import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { TooltipIconButton } from "./tooltip-icon-button";

describe("TooltipIconButton", () => {
  it("nomme le bouton et affiche l'infobulle au survol", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<TooltipIconButton label="Supprimer" icon={<svg aria-hidden />} onClick={onClick} />);
    const button = screen.getByRole("button", { name: "Supprimer" });
    expect(button).toHaveAttribute("type", "button");
    expect(button).not.toHaveAttribute("aria-pressed");
    await user.hover(button);
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Supprimer");
    await user.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("garde son infobulle quand il est désactivé, sans aria-label sur l'enveloppe", async () => {
    const user = userEvent.setup();
    render(<TooltipIconButton label="Annuler" icon={<svg aria-hidden />} disabled />);
    const button = screen.getByRole("button", { name: "Annuler" });
    expect(button).toBeDisabled();
    const wrapper = button.parentElement;
    if (!wrapper) throw new Error("enveloppe absente");
    expect(wrapper).not.toHaveAttribute("aria-label");
    await user.hover(wrapper);
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Annuler");
  });

  it("sert de bascule avec aria-pressed", () => {
    const { rerender } = render(
      <TooltipIconButton label="Aimantation" icon={<svg aria-hidden />} pressed={false} />,
    );
    expect(screen.getByRole("button", { name: "Aimantation" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    rerender(<TooltipIconButton label="Aimantation" icon={<svg aria-hidden />} pressed />);
    const button = screen.getByRole("button", { name: "Aimantation" });
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(button).toHaveClass("MuiIconButton-colorPrimary");
  });

  it("affiche une infobulle différente du nom accessible", async () => {
    const user = userEvent.setup();
    render(
      <TooltipIconButton
        label="Supprimer « Dune »"
        tooltip="Supprimer"
        icon={<svg aria-hidden />}
        color="error"
        size="medium"
        type="submit"
      />,
    );
    const button = screen.getByRole("button", { name: "Supprimer « Dune »" });
    expect(button).toHaveAttribute("type", "submit");
    expect(button).toHaveClass("MuiIconButton-colorError");
    await user.hover(button);
    expect(await screen.findByRole("tooltip")).toHaveTextContent(/^Supprimer$/);
  });
});
