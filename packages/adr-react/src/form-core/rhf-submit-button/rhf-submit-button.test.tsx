import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RHFTextField } from "../../form-text";
import { renderInForm } from "../../test-utils";
import { RHFSubmitButton } from "./rhf-submit-button";

describe("RHFSubmitButton", () => {
  it("soumet le formulaire et se désactive pendant l'envoi", async () => {
    let finish: () => void = () => undefined;
    const onSubmit = (): Promise<void> =>
      new Promise((resolve) => {
        finish = resolve;
      });
    const { user } = renderInForm(<RHFSubmitButton>Créer le livre</RHFSubmitButton>, {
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
        <RHFTextField name="title" label="Titre" />
        <RHFSubmitButton disableWhenPristine />
      </>,
      { defaultValues: { title: "" } },
    );
    const button = screen.getByRole("button", { name: "Enregistrer" });
    expect(button).toBeDisabled();
    await user.type(screen.getByRole("textbox", { name: "Titre" }), "D");
    expect(button).toBeEnabled();
  });

  it("respecte disabled", () => {
    renderInForm(<RHFSubmitButton disabled>Valider</RHFSubmitButton>, { defaultValues: {} });
    expect(screen.getByRole("button", { name: "Valider" })).toBeDisabled();
  });

  it("disparaît en mode consultation", () => {
    renderInForm(<RHFSubmitButton>Valider</RHFSubmitButton>, {
      defaultValues: {},
      formProps: { mode: "view" },
    });
    expect(screen.queryByRole("button", { name: "Valider" })).not.toBeInTheDocument();
  });
});
