import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RHFFileDropzoneField } from "./rhf-file-dropzone-field";
import { renderInForm } from "../../test-utils";

const csv = (name: string): File => new File(["a;b"], name, { type: "text/csv" });

describe("RHFFileDropzoneField", () => {
  it("rappelle les contraintes et ouvre le sélecteur au clavier", async () => {
    const { user } = renderInForm(
      <RHFFileDropzoneField
        name="files"
        label="Imports"
        accept=".csv"
        maxSize={1_000_000}
        maxFiles={2}
      />,
      { defaultValues: { files: [] } },
    );
    const zone = screen.getByRole("button", { name: /Glissez-déposez/ });
    expect(zone).toHaveAccessibleDescription(
      /Formats : \.csv · .* au plus par fichier · 2 fichier\(s\) au plus/,
    );
    const input = document.querySelector<HTMLInputElement>("input[type=file]")!;
    let opened = 0;
    input.addEventListener("click", () => {
      opened += 1;
    });
    await user.tab();
    expect(zone).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    await user.click(zone);
    expect(opened).toBe(3);
  });

  it("accepte les fichiers déposés dans la limite du nombre maximal", () => {
    const { form } = renderInForm(
      <RHFFileDropzoneField name="files" label="Imports" maxFiles={2} prompt="Déposez ici" />,
      {
        defaultValues: { files: [] },
      },
    );
    const zone = screen.getByRole("button", { name: /Déposez ici/ });
    // Le glisser-déposer natif n'est pas simulable par user-event.
    fireEvent.dragOver(zone);
    fireEvent.drop(zone, { dataTransfer: { files: [csv("a.csv"), csv("b.csv"), csv("c.csv")] } });
    expect((form().getValues("files") as File[]).map((file) => file.name)).toEqual([
      "a.csv",
      "b.csv",
    ]);
    expect(screen.getByText(/« c\.csv » : 2 fichier\(s\) au plus\./)).toBeInTheDocument();
    fireEvent.dragLeave(zone);
  });

  it("ignore le dépôt et le clavier quand le champ est désactivé", () => {
    const { form } = renderInForm(<RHFFileDropzoneField name="files" label="Imports" disabled />, {
      defaultValues: { files: [] },
    });
    const zone = screen.getByRole("button", { name: /Glissez-déposez/ });
    expect(zone).toHaveAttribute("aria-disabled", "true");
    fireEvent.drop(zone, { dataTransfer: { files: [csv("a.csv")] } });
    fireEvent.click(zone);
    expect(form().getValues("files")).toEqual([]);
  });
});
