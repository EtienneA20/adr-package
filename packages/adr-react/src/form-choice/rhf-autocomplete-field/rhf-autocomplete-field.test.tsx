import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RHFAutocompleteField } from "./rhf-autocomplete-field";
import { renderInForm } from "../../test-utils";

const countries = [
  { value: "FR", label: "France" },
  { value: "BE", label: "Belgique" },
  { value: "CH", label: "Suisse", disabled: true },
];

describe("RHFAutocompleteField", () => {
  it("filtre les options à la frappe et enregistre la valeur choisie", async () => {
    const { user, form } = renderInForm(
      <RHFAutocompleteField name="country" label="Pays" options={countries} />,
      {
        defaultValues: { country: null },
      },
    );
    const input = screen.getByRole("combobox", { name: "Pays" });
    await user.type(input, "bel");
    expect(screen.getAllByRole("option")).toHaveLength(1);
    await user.click(screen.getByRole("option", { name: "Belgique" }));
    expect(form().getValues("country")).toBe("BE");
    expect(input).toHaveValue("Belgique");
  });

  it("affiche un message sans résultat et efface la valeur", async () => {
    const { user, form } = renderInForm(
      <RHFAutocompleteField
        name="country"
        label="Pays"
        options={countries}
        noOptionsText="Pays inconnu"
      />,
      { defaultValues: { country: "FR" } },
    );
    const input = screen.getByRole("combobox", { name: "Pays" });
    expect(input).toHaveValue("France");
    // Le bouton d'effacement de MUI n'apparaît qu'avec le focus.
    await user.click(input);
    await user.click(screen.getByRole("button", { name: "Effacer" }));
    expect(form().getValues("country")).toBeNull();
    await user.type(input, "zzz");
    expect(screen.getByText("Pays inconnu")).toBeInTheDocument();
  });
});
