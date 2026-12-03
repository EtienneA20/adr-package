import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RHFFormActions } from "./rhf-form-actions";

describe("RHFFormActions", () => {
  it("rend les boutons dans l'ordre de lecture", () => {
    render(
      <RHFFormActions align="space-between" sx={{ mt: 2 }}>
        <button type="button">Annuler</button>
        <button type="submit">Enregistrer</button>
      </RHFFormActions>,
    );
    const buttons = screen.getAllByRole("button");
    expect(buttons.map((button) => button.textContent)).toEqual(["Annuler", "Enregistrer"]);
  });

  it("aligne à droite par défaut", () => {
    const { container } = render(
      <RHFFormActions>
        <button type="submit">Enregistrer</button>
      </RHFFormActions>,
    );
    expect(container.firstElementChild).toHaveStyle({ justifyContent: "flex-end" });
  });
});
