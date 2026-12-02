import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DateTimeText } from "./date-time-text";

describe("DateTimeText", () => {
  it("affiche la date et l'heure", () => {
    render(<DateTimeText value="2026-03-10T14:30:00" />);
    expect(screen.getByText("10/03/2026 14:30")).toHaveAttribute("datetime", "2026-03-10T14:30:00");
  });

  it("affiche le texte de remplacement sans valeur ou pour une valeur invalide", () => {
    const { rerender } = render(<DateTimeText value={null} />);
    expect(screen.getByText("—")).toBeInTheDocument();
    rerender(<DateTimeText value={"pas une date"} fallback="Non renseigné" />);
    expect(screen.getByText("Non renseigné")).toBeInTheDocument();
  });
});
