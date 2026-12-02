import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CurrencyText } from "./currency-text";

describe("CurrencyText", () => {
  it("affiche le montant en euros", () => {
    render(<CurrencyText value={1234.5} />);
    // Espaces insécables (fines ou non) selon la version d’ICU : toutes acceptées.
    expect(screen.getByText(/^1\s234,50\s€$/)).toBeInTheDocument();
  });

  it("affiche le texte de remplacement sans valeur ou pour une valeur invalide", () => {
    const { rerender } = render(<CurrencyText value={null} />);
    expect(screen.getByText("—")).toBeInTheDocument();
    rerender(<CurrencyText value={Number.NaN} fallback="Non renseigné" />);
    expect(screen.getByText("Non renseigné")).toBeInTheDocument();
  });
});
