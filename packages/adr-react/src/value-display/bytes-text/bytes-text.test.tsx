import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BytesText } from "./bytes-text";

describe("BytesText", () => {
  it("affiche la taille en unités françaises", () => {
    render(<BytesText value={1500000} decimals={1} />);
    expect(screen.getByText(/1,5\s?Mo/)).toBeInTheDocument();
  });

  it("affiche le texte de remplacement sans valeur ou pour une valeur invalide", () => {
    const { rerender } = render(<BytesText value={null} />);
    expect(screen.getByText("—")).toBeInTheDocument();
    rerender(<BytesText value={Number.NaN} fallback="Non renseigné" />);
    expect(screen.getByText("Non renseigné")).toBeInTheDocument();
  });
});
