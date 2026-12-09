import { EColorMode } from "@etiennea20/adr-misc";
import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import { EColorModeStorage } from "../color-mode-storage";
import { ColorModeToggle } from "./color-mode-toggle";

describe("ColorModeToggle", () => {
  afterEach(() => {
    delete document.documentElement.dataset.theme;
    document.cookie = "theme=; Max-Age=0; Path=/";
    localStorage.clear();
  });

  it("décrit l'action à venir et bascule le mode au clic", async () => {
    const user = userEvent.setup();
    render(<ColorModeToggle />);
    await user.click(screen.getByRole("button", { name: "Passer en mode sombre" }));
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(document.cookie).toContain("theme=dark");
    await user.click(screen.getByRole("button", { name: "Passer en mode clair" }));
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("part du mode déjà posé sur <html>", () => {
    document.documentElement.dataset.theme = EColorMode.DARK;
    render(<ColorModeToggle initialMode={EColorMode.LIGHT} />);
    expect(screen.getByRole("button", { name: "Passer en mode clair" })).toBeInTheDocument();
  });

  it("accepte des libellés et localStorage", async () => {
    const user = userEvent.setup();
    render(
      <ColorModeToggle
        storage={EColorModeStorage.LOCAL_STORAGE}
        darkLabel="Dark mode"
        lightLabel="Light mode"
        sx={{ ml: 1 }}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Dark mode" }));
    expect(localStorage.getItem("theme")).toBe("dark");
    expect(screen.getByRole("button", { name: "Light mode" })).toBeInTheDocument();
  });
});
