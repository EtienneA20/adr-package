import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LoadingState } from "./loading-state";

describe("LoadingState", () => {
  it.each(["list", "table", "cards", "text"] as const)(
    "annonce le chargement (forme %s)",
    (variant) => {
      render(<LoadingState variant={variant} rows={2} label="Chargement des livres…" />);
      expect(screen.getByRole("status")).toHaveTextContent("Chargement des livres…");
    },
  );

  it("affiche trois éléments par défaut, masqués aux lecteurs d'écran", () => {
    const { container } = render(<LoadingState />);
    expect(screen.getByRole("status")).toHaveTextContent("Chargement…");
    const placeholders = container.querySelector("[aria-hidden='true']");
    expect(placeholders?.children).toHaveLength(3);
  });
});
