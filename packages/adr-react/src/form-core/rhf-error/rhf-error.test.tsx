import { ApiRequestError } from "@etiennea20/adr-misc/contract";
import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { RHFError } from "./rhf-error";
import { RHFTextField } from "../../form-text";
import { renderInForm } from "../../test-utils";

const schema = z
  .object({ title: z.string().min(1, "Titre requis"), author: z.string().min(1, "Auteur requis") })
  .refine((value) => value.title !== value.author, { message: "Titre et auteur identiques." });

const fields = (
  <>
    <RHFError fieldLabels={{ title: "Titre du livre" }} />
    <RHFTextField name="title" label="Titre" />
    <RHFTextField name="author" label="Auteur" />
  </>
);

describe("RHFError", () => {
  it("n'affiche rien sans erreur", () => {
    renderInForm(fields, { defaultValues: { title: "", author: "" } });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("liste les champs en erreur après une soumission, avec un lien qui les cible", async () => {
    const { user } = renderInForm(fields, { defaultValues: { title: "", author: "" }, schema });
    await user.click(screen.getByRole("button", { name: "Envoyer" }));
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Le formulaire contient des erreurs");
    expect(alert).toHaveTextContent("Titre du livre : Titre requis");
    expect(alert).toHaveTextContent("Auteur : Auteur requis");
    await user.click(screen.getByRole("button", { name: "Auteur" }));
    expect(screen.getByRole("textbox", { name: "Auteur" })).toHaveFocus();
  });

  it("nomme par son chemin un champ dont le libellé n'est pas un texte", async () => {
    const { user } = renderInForm(
      <>
        <RHFError />
        <RHFTextField name="title" label={<span>Titre</span>} />
      </>,
      {
        defaultValues: { title: "" },
        schema: z.object({ title: z.string().min(1, "Titre requis") }),
      },
    );
    await user.click(screen.getByRole("button", { name: "Envoyer" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("title : Titre requis");
  });

  it("affiche l'erreur globale du schéma", async () => {
    const { user } = renderInForm(fields, { defaultValues: { title: "X", author: "X" }, schema });
    await user.click(screen.getByRole("button", { name: "Envoyer" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Titre et auteur identiques.");
  });

  it("affiche l'erreur du serveur avec sa référence copiable", async () => {
    const onSubmit = vi.fn().mockRejectedValue(
      new ApiRequestError({
        type: "about:blank",
        title: "Conflit",
        status: 409,
        detail: "Ce livre est déjà emprunté.",
        code: "CONFLICT",
        requestId: "req-77",
      }),
    );
    const { user } = renderInForm(
      <RHFError title="Enregistrement impossible" showFieldErrors={false} />,
      { defaultValues: {}, onSubmit },
    );
    await user.click(screen.getByRole("button", { name: "Envoyer" }));
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Enregistrement impossible");
    expect(alert).toHaveTextContent("Ce livre est déjà emprunté.");
    expect(screen.getByText("req-77")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Copier la référence de l'erreur" }),
    ).toBeInTheDocument();
  });
});
