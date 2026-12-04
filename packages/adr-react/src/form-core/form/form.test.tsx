import { ApiRequestError } from "@etiennea20/adr-misc/contract";
import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { TextInputField } from "../../form-text";
import { renderInForm } from "../../test-utils";
import { FormErrorSummary } from "../form-error-summary";

const schema = z.object({ title: z.string().min(1, "Le titre est obligatoire.") });

describe("Form", () => {
  it("rend un formulaire nommé et soumet les valeurs validées", async () => {
    const { user, onSubmit } = renderInForm(<TextInputField name="title" label="Titre" />, {
      defaultValues: { title: "" },
      schema,
    });
    expect(screen.getByRole("form", { name: "Formulaire de test" })).toBeInTheDocument();
    await user.type(screen.getByRole("textbox", { name: "Titre" }), "Dune");
    await user.click(screen.getByRole("button", { name: "Envoyer" }));
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({ title: "Dune" });
    });
  });

  it("ne soumet pas des valeurs invalides et affiche l'erreur du schéma", async () => {
    const { user, onSubmit } = renderInForm(<TextInputField name="title" label="Titre" />, {
      defaultValues: { title: "" },
      schema,
    });
    await user.click(screen.getByRole("button", { name: "Envoyer" }));
    expect(await screen.findByText("Le titre est obligatoire.")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole("textbox", { name: "Titre" })).toHaveAttribute("aria-invalid", "true");
  });

  it("reporte une erreur d'API sur le champ concerné", async () => {
    const onSubmit = vi.fn().mockRejectedValue(
      new ApiRequestError({
        type: "about:blank",
        title: "Requête invalide",
        status: 400,
        code: "VALIDATION_FAILED",
        errors: [{ path: "title", message: "Ce titre existe déjà." }],
      }),
    );
    const { user } = renderInForm(<TextInputField name="title" label="Titre" />, {
      defaultValues: { title: "Dune" },
      onSubmit,
    });
    await user.click(screen.getByRole("button", { name: "Envoyer" }));
    expect(await screen.findByText("Ce titre existe déjà.")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Titre" })).toHaveFocus();
  });

  it("pose une erreur globale générique pour une erreur inattendue et appelle onError", async () => {
    const onSubmit = vi.fn().mockRejectedValue(new TypeError("Network Error"));
    const { user } = renderInForm(
      <>
        <FormErrorSummary />
        <TextInputField name="title" label="Titre" />
      </>,
      { defaultValues: { title: "Dune" }, onSubmit },
    );
    await user.click(screen.getByRole("button", { name: "Envoyer" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("L'enregistrement a échoué");
  });
});
