import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TextInputField } from "../../form-text";
import { renderInForm } from "../../test-utils";
import { ResetButton } from "./reset-button";

describe("ResetButton", () => {
  it("rétablit les valeurs initiales, et n'est actif qu'après une modification", async () => {
    const { user } = renderInForm(
      <>
        <TextInputField name="title" label="Titre" />
        <ResetButton />
      </>,
      { defaultValues: { title: "Dune" } },
    );
    const reset = screen.getByRole("button", { name: "Réinitialiser" });
    const input = screen.getByRole("textbox", { name: "Titre" });
    expect(reset).toBeDisabled();
    await user.type(input, " Messiah");
    expect(reset).toBeEnabled();
    expect(reset).toHaveAttribute("type", "button");
    await user.click(reset);
    expect(input).toHaveValue("Dune");
    expect(reset).toBeDisabled();
  });

  it("rétablit les valeurs fournies", async () => {
    const { user } = renderInForm(
      <>
        <TextInputField name="title" label="Titre" />
        <ResetButton values={{ title: "Germinal" }}>Annuler</ResetButton>
      </>,
      { defaultValues: { title: "Dune" } },
    );
    await user.type(screen.getByRole("textbox", { name: "Titre" }), "!");
    await user.click(screen.getByRole("button", { name: "Annuler" }));
    expect(screen.getByRole("textbox", { name: "Titre" })).toHaveValue("Germinal");
  });

  it("respecte disabled", async () => {
    const { user } = renderInForm(
      <>
        <TextInputField name="title" label="Titre" />
        <ResetButton disabled />
      </>,
      { defaultValues: { title: "" } },
    );
    await user.type(screen.getByRole("textbox", { name: "Titre" }), "x");
    expect(screen.getByRole("button", { name: "Réinitialiser" })).toBeDisabled();
  });
});
