import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { IconSwap } from "./icon-swap";

describe("IconSwap", () => {
  it("superpose les deux icônes et ne montre que celle de l'état courant", () => {
    const icons = { from: <i data-testid="croix" />, to: <i data-testid="coche" /> };
    const { rerender, container } = render(<IconSwap {...icons} active={false} />);
    expect(screen.getByTestId("croix").parentElement).toHaveAttribute("data-active", "true");
    expect(screen.getByTestId("coche").parentElement).toHaveAttribute("data-active", "false");
    expect(screen.getByTestId("coche").parentElement).toHaveStyle({ opacity: "0" });

    rerender(<IconSwap {...icons} active />);
    expect(screen.getByTestId("croix").parentElement).toHaveAttribute("data-active", "false");
    expect(screen.getByTestId("coche").parentElement).toHaveAttribute("data-active", "true");
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  });
});
