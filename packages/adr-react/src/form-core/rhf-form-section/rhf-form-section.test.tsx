import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RHFFormSection } from "./rhf-form-section";

describe("RHFFormSection", () => {
  it("nomme le groupe par son titre et affiche la description", () => {
    render(
      <RHFFormSection title="Auteur" description="Tel qu'imprimé sur la couverture." columns={2}>
        <label>
          Nom <input />
        </label>
      </RHFFormSection>,
    );
    const group = screen.getByRole("group", { name: "Auteur" });
    expect(group).toHaveTextContent("Tel qu'imprimé sur la couverture.");
    expect(screen.getByRole("textbox", { name: "Nom" })).toBeInTheDocument();
  });

  it("désactive les champs natifs du groupe", () => {
    render(
      <RHFFormSection title="Adresse" disabled sx={{ mt: 1 }}>
        <label>
          Rue <input />
        </label>
      </RHFFormSection>,
    );
    expect(screen.getByRole("textbox", { name: "Rue" })).toBeDisabled();
  });
});
