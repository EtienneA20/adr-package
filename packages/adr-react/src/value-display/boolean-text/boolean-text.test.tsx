import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BooleanText } from "./boolean-text";

describe("BooleanText", () => {
  it("affiche Oui ou Non par défaut", () => {
    const { rerender } = render(<BooleanText value={true} />);
    expect(screen.getByText("Oui")).toBeInTheDocument();
    rerender(<BooleanText value={false} />);
    expect(screen.getByText("Non")).toBeInTheDocument();
  });

  it("accepte des libellés métier et un texte de remplacement", () => {
    const { rerender } = render(
      <BooleanText value={true} trueLabel="Disponible" falseLabel="Emprunté" />,
    );
    expect(screen.getByText("Disponible")).toBeInTheDocument();
    rerender(<BooleanText value={null} fallback="Inconnu" />);
    expect(screen.getByText("Inconnu")).toBeInTheDocument();
  });
});
