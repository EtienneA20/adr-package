import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RelativeTimeText } from "./relative-time-text";

describe("RelativeTimeText", () => {
  it("situe l'instant par rapport à la référence et garde la date exacte", () => {
    render(<RelativeTimeText value="2026-01-12T10:00:00" now="2026-01-15T10:00:00" />);
    const time = screen.getByText("il y a 3 jours");
    expect(time).toHaveAttribute("title", "12/01/2026 10:00");
  });

  it("affiche le texte de remplacement sans valeur ou pour une valeur invalide", () => {
    const { rerender } = render(<RelativeTimeText value={null} />);
    expect(screen.getByText("—")).toBeInTheDocument();
    rerender(<RelativeTimeText value={"pas une date"} fallback="Non renseigné" />);
    expect(screen.getByText("Non renseigné")).toBeInTheDocument();
  });
});
