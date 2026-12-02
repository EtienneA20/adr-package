import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PercentText } from "./percent-text";

describe("PercentText", () => {
  it("affiche la proportion en pourcentage", () => {
    render(<PercentText value={0.125} maximumFractionDigits={1} />);
    // Espaces insécables (fines ou non) selon la version d’ICU : toutes acceptées.
    expect(screen.getByText(/^12,5\s%$/)).toBeInTheDocument();
  });

  it("affiche le texte de remplacement sans valeur ou pour une valeur invalide", () => {
    const { rerender } = render(<PercentText value={null} />);
    expect(screen.getByText("—")).toBeInTheDocument();
    rerender(<PercentText value={Number.NaN} fallback="Non renseigné" />);
    expect(screen.getByText("Non renseigné")).toBeInTheDocument();
  });
});
