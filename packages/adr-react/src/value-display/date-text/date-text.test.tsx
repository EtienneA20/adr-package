import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DateText } from "./date-text";

describe("DateText", () => {
  it("affiche la date au format français dans un élément time", () => {
    render(<DateText value="1965-08-01" />);
    expect(screen.getByText("01/08/1965").tagName).toBe("TIME");
    expect(screen.getByText("01/08/1965")).toHaveAttribute("datetime", "1965-08-01");
  });

  it("accepte un autre format et une Date", () => {
    render(<DateText value={new Date(2026, 0, 31)} format="YYYY-MM-DD" />);
    expect(screen.getByText("2026-01-31")).toBeInTheDocument();
  });

  it("affiche le texte de remplacement sans valeur ou pour une valeur invalide", () => {
    const { rerender } = render(<DateText value={null} />);
    expect(screen.getByText("—")).toBeInTheDocument();
    rerender(<DateText value={"pas une date"} fallback="Non renseigné" />);
    expect(screen.getByText("Non renseigné")).toBeInTheDocument();
  });
});
