import { screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { renderInForm } from "../../test-utils";
import { RHFFileField } from "./rhf-file-field";

const pdf = new File(["%PDF"], "justificatif.pdf", { type: "application/pdf" });
const photo = new File(["x".repeat(2048)], "photo.png", { type: "image/png" });

/**
 * Sélecteur de fichiers natif du champ (caché, ouvert par le bouton).
 *
 * @returns L'élément `<input type="file">`.
 */
function fileInput(): HTMLInputElement {
  return document.querySelector<HTMLInputElement>("input[type=file]")!;
}

describe("RHFFileField", () => {
  it("enregistre le fichier choisi et l'affiche avec un bouton pour le retirer", async () => {
    const { user, form } = renderInForm(
      <RHFFileField name="proof" label="Justificatif" accept=".pdf" />,
      {
        defaultValues: { proof: null },
      },
    );
    expect(screen.getByRole("group", { name: "Justificatif" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Choisir un fichier" })).toBeInTheDocument();
    await user.upload(fileInput(), pdf);
    expect(form().getValues("proof")).toBe(pdf);
    expect(screen.getByText("justificatif.pdf")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Retirer justificatif.pdf" }));
    expect(form().getValues("proof")).toBeNull();
  });

  it("refuse un fichier d'un type non accepté ou trop lourd, avec un message", async () => {
    const { form } = renderInForm(
      <RHFFileField
        name="files"
        label="Pièces"
        accept="image/*"
        maxSize={1024}
        multiple
        maxFiles={2}
      />,
      { defaultValues: { files: [] } },
    );
    // Sans le filtre `accept` du système (fichier glissé, sélecteur « Tous les fichiers »).
    const user = userEvent.setup({ applyAccept: false });
    await user.upload(fileInput(), [pdf, photo]);
    expect(form().getValues("files")).toEqual([]);
    expect(
      screen.getByText(/« justificatif\.pdf » : type de fichier non accepté\./),
    ).toBeInTheDocument();
    expect(screen.getByText(/« photo\.png » dépasse/)).toBeInTheDocument();
  });

  it("ouvre le sélecteur du système avec le bouton", async () => {
    const { user } = renderInForm(
      <RHFFileField name="f" label="Fichier" buttonLabel="Parcourir" />,
      {
        defaultValues: { f: null },
      },
    );
    const input = fileInput();
    let opened = false;
    input.addEventListener("click", () => {
      opened = true;
    });
    await user.click(screen.getByRole("button", { name: "Parcourir" }));
    expect(opened).toBe(true);
  });
});
