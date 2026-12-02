import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SubmitButton } from "./submit-button";
import { TextInputField } from "../../form-text";
import { renderInForm } from "../../test-utils";

describe("SubmitButton", () => {
  it("soumet le formulaire et se désactive pendant l'envoi", async () => {
    let finish: () => void = () => undefined;
    const onSubmit = (): Promise<void> =>
      new Promise((resolve) => {
        finish = resolve;
      });
    const { user } = renderInForm(<SubmitButton>Créer le livre</SubmitButton>, {
      defaultValues: {},
      onSubmit,
    });
    const button = screen.getByRole("button", { name: "Créer le livre" });
    expect(button).toHaveAttribute("type", "submit");
    await user.click(button);
    await waitFor(() => {
      expect(button).toBeDisabled();
    });
    finish();
    await waitFor(() => {
      expect(button).toBeEnabled();
    });
  });

  it("libellé par défaut « Enregistrer » et désactivation tant que rien n'est modifié", async () => {
    const { user } = renderInForm(
      <>
        <TextInputField name="title" label="Titre" />
        <SubmitButton disableWhenPristine />
      </>,
      { defaultValues: { title: "" } },
    );
    const button = screen.getByRole("button", { name: "Enregistrer" });
    expect(button).toBeDisabled();
    await user.type(screen.getByRole("textbox", { name: "Titre" }), "D");
    expect(button).toBeEnabled();
  });

  it("respecte disabled", () => {
    renderInForm(<SubmitButton disabled>Valider</SubmitButton>, { defaultValues: {} });
    expect(screen.getByRole("button", { name: "Valider" })).toBeDisabled();
  });
});
