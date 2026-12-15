import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { IconAction } from "./icon-action";

describe("IconAction", () => {
  it("est un bouton nommé qui lance son action", async () => {
    const onClick = vi.fn();
    render(<IconAction label="Supprimer" icon={<svg />} color="error" onClick={onClick} />);
    const button = screen.getByRole("button", { name: "Supprimer" });
    expect(button).not.toHaveAttribute("aria-pressed");
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("expose l'état d'une bascule et peut être indisponible", () => {
    render(
      <>
        <IconAction label="Aimantation" icon={<svg />} pressed onClick={vi.fn()} />
        <IconAction label="Monter" icon={<svg />} disabled onClick={vi.fn()} />
      </>,
    );
    expect(screen.getByRole("button", { name: "Aimantation" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Monter" })).toBeDisabled();
  });
});
