import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { NumberText } from "./number-text";

describe("NumberText", () => {
  it("affiche le nombre et son unité", () => {
    render(<NumberText value={1234.5} unit="pages" />);
    // Espaces insécables (fines ou non) selon la version d’ICU : toutes acceptées.
    expect(screen.getByText(/^1\s234,5\spages$/)).toBeInTheDocument();
  });

  it("respecte les décimales", () => {
    render(<NumberText value={2} minimumFractionDigits={2} />);
    expect(screen.getByText("2,00")).toBeInTheDocument();
  });

  it("affiche le texte de remplacement sans valeur ou pour une valeur invalide", () => {
    const { rerender } = render(<NumberText value={null} />);
    expect(screen.getByText("—")).toBeInTheDocument();
    rerender(<NumberText value={Number.NaN} fallback="Non renseigné" />);
    expect(screen.getByText("Non renseigné")).toBeInTheDocument();
  });
});
