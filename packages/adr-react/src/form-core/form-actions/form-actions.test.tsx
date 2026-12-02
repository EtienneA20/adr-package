import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FormActions } from "./form-actions";

describe("FormActions", () => {
  it("rend les boutons dans l'ordre de lecture", () => {
    render(
      <FormActions align="space-between" sx={{ mt: 2 }}>
        <button type="button">Annuler</button>
        <button type="submit">Enregistrer</button>
      </FormActions>,
    );
    const buttons = screen.getAllByRole("button");
    expect(buttons.map((button) => button.textContent)).toEqual(["Annuler", "Enregistrer"]);
  });

  it("aligne à droite par défaut", () => {
    const { container } = render(
      <FormActions>
        <button type="submit">Enregistrer</button>
      </FormActions>,
    );
    expect(container.firstElementChild).toHaveStyle({ justifyContent: "flex-end" });
  });
});
