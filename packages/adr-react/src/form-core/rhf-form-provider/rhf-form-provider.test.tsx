import { Button } from "@mui/material";
import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import type { ReactElement } from "react";
import { useForm } from "react-hook-form";
import { describe, expect, it, vi } from "vitest";

import { RHFTextField } from "../../form-text";
import { renderInForm } from "../../test-utils";
import { useRHFFormContext } from "../use-rhf-form-context";
import { RHFFormProvider } from "./rhf-form-provider";

/**
 * Bouton d'envoi placé hors de l'élément `<form>` (actions d'une fenêtre).
 *
 * @returns Le bouton.
 */
function ExternalSave(): ReactElement {
  const { submit } = useRHFFormContext();
  return <Button onClick={() => void submit()}>Enregistrer</Button>;
}

describe("RHFFormProvider", () => {
  it("soumet les valeurs depuis un bouton hors de l'élément form", async () => {
    const onSubmit = vi.fn();
    const onSuccess = vi.fn();
    function Harness(): ReactElement {
      const form = useForm({ defaultValues: { title: "" } });
      return (
        <RHFFormProvider form={form} onSubmit={onSubmit} onSuccess={onSuccess}>
          <RHFTextField name="title" label="Titre" />
          <ExternalSave />
        </RHFFormProvider>
      );
    }
    const user = userEvent.setup();
    render(<Harness />);
    expect(screen.queryByRole("form")).not.toBeInTheDocument();
    await user.type(screen.getByRole("textbox", { name: "Titre" }), "Dune");
    await user.click(screen.getByRole("button", { name: "Enregistrer" }));
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({ title: "Dune" });
    });
    expect(onSuccess).toHaveBeenCalledWith(undefined, { title: "Dune" });
  });

  it("passe tous les champs en lecture seule et ne soumet rien en mode consultation", async () => {
    const { user, onSubmit } = renderInForm(<RHFTextField name="title" label="Titre" />, {
      defaultValues: { title: "Dune" },
      formProps: { mode: "view" },
    });
    const input = screen.getByRole("textbox", { name: "Titre" });
    expect(input).toHaveAttribute("readonly");
    expect(screen.queryByRole("button", { name: "Envoyer" })).not.toBeInTheDocument();
    await user.type(input, "{Enter}");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("applique les valeurs par défaut des champs", () => {
    renderInForm(<RHFTextField name="title" label="Titre" />, {
      defaultValues: { title: "" },
      formProps: { fieldDefaults: { size: "small", variant: "filled", disabled: true } },
    });
    const input = screen.getByRole("textbox", { name: "Titre" });
    expect(input).toBeDisabled();
    expect(input.closest(".MuiFilledInput-root")).toHaveClass("MuiInputBase-sizeSmall");
  });

  it("laisse une prop du champ l'emporter sur la valeur par défaut", () => {
    renderInForm(<RHFTextField name="title" label="Titre" readOnly={false} disabled={false} />, {
      defaultValues: { title: "" },
      formProps: { fieldDefaults: { readOnly: true, disabled: true } },
    });
    const input = screen.getByRole("textbox", { name: "Titre" });
    expect(input).not.toHaveAttribute("readonly");
    expect(input).toBeEnabled();
  });

  it("demande confirmation avant de quitter la page tant qu'il reste des modifications", async () => {
    const { user } = renderInForm(<RHFTextField name="title" label="Titre" />, {
      defaultValues: { title: "" },
      formProps: { warnUnsavedChanges: true },
    });
    await user.type(screen.getByRole("textbox", { name: "Titre" }), "Dune");
    const event = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  it("ne demande pas de confirmation en mode consultation", () => {
    renderInForm(<RHFTextField name="title" label="Titre" />, {
      defaultValues: { title: "" },
      formProps: { warnUnsavedChanges: true, mode: "view" },
    });
    const event = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });
});
