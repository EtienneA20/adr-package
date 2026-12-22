import { act, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { RHFTextField } from "../../form-text";
import { renderInForm } from "../../test-utils";
import { RHFSubmitButton } from "./rhf-submit-button";

/**
 * Annonce placée après un bouton (`renderInForm` ajoute son propre bouton d'envoi).
 *
 * @param button - Bouton testé.
 * @returns L'élément `status`, ou `null`.
 */
function statusOf(button: HTMLElement): HTMLElement | null {
  const sibling = button.nextElementSibling;
  return sibling?.querySelector<HTMLElement>("[role=status]") ?? null;
}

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

  it("confirme un envoi réussi par une coche annoncée, sans changer le nom du bouton", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { user } = renderInForm(<RHFSubmitButton successLabel="Livre créé" />, {
      defaultValues: {},
      onSubmit: () => Promise.resolve(),
    });
    const button = screen.getByRole("button", { name: "Enregistrer" });
    expect(button.querySelector("svg")).toBeNull();
    await user.click(button);
    await waitFor(() => {
      expect(statusOf(button)).toHaveTextContent("Livre créé");
    });
    expect(button.querySelector("svg")).toBeInTheDocument();
    expect(button).toHaveAccessibleName("Enregistrer");
    await act(() => vi.advanceTimersByTimeAsync(1600));
    expect(statusOf(button)).toBeEmptyDOMElement();
    expect(button.querySelector("svg")).toBeNull();
    vi.useRealTimers();
  });

  it("ne confirme rien avec confirmSuccess={false}", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const { user } = renderInForm(<RHFSubmitButton confirmSuccess={false} />, {
      defaultValues: {},
      onSubmit,
    });
    const button = screen.getByRole("button", { name: "Enregistrer" });
    await user.click(button);
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalled();
      expect(button).toBeEnabled();
    });
    expect(statusOf(button)).toBeNull();
  });

  it("ne confirme pas un échec", async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error("panne"));
    const { user } = renderInForm(<RHFSubmitButton />, { defaultValues: {}, onSubmit });
    const button = screen.getByRole("button", { name: "Enregistrer" });
    await user.click(button);
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalled();
      expect(button).toBeEnabled();
    });
    expect(statusOf(button)).toBeEmptyDOMElement();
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
