import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FormSection } from "./form-section";

describe("FormSection", () => {
  it("nomme le groupe par son titre et affiche la description", () => {
    render(
      <FormSection title="Auteur" description="Tel qu'imprimé sur la couverture." columns={2}>
        <label>
          Nom <input />
        </label>
      </FormSection>,
    );
    const group = screen.getByRole("group", { name: "Auteur" });
    expect(group).toHaveTextContent("Tel qu'imprimé sur la couverture.");
    expect(screen.getByRole("textbox", { name: "Nom" })).toBeInTheDocument();
  });

  it("désactive les champs natifs du groupe", () => {
    render(
      <FormSection title="Adresse" disabled sx={{ mt: 1 }}>
        <label>
          Rue <input />
        </label>
      </FormSection>,
    );
    expect(screen.getByRole("textbox", { name: "Rue" })).toBeDisabled();
  });
});
