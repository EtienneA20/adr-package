import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RHFResetButton } from "./rhf-reset-button";
import { RHFTextField } from "../../form-text";
import { renderInForm } from "../../test-utils";

describe("RHFResetButton", () => {
  it("rétablit les valeurs initiales, et n'est actif qu'après une modification", async () => {
    const { user } = renderInForm(
      <>
        <RHFTextField name="title" label="Titre" />
        <RHFResetButton />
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
        <RHFTextField name="title" label="Titre" />
        <RHFResetButton values={{ title: "Germinal" }}>Annuler</RHFResetButton>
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
        <RHFTextField name="title" label="Titre" />
        <RHFResetButton disabled />
      </>,
      { defaultValues: { title: "" } },
    );
    await user.type(screen.getByRole("textbox", { name: "Titre" }), "x");
    expect(screen.getByRole("button", { name: "Réinitialiser" })).toBeDisabled();
  });

  it("disparaît en mode consultation", () => {
    renderInForm(<RHFResetButton />, { defaultValues: {}, formProps: { mode: "view" } });
    expect(screen.queryByRole("button", { name: "Réinitialiser" })).not.toBeInTheDocument();
  });
});
