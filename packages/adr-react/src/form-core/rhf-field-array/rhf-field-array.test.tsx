import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { z } from "zod";

import { RHFFieldArray } from "./rhf-field-array";
import { RHFTextField } from "../../form-text";
import { renderInForm } from "../../test-utils";

interface IForm {
  authors: { name: string }[];
}

/**
 * Liste d'auteurs de test.
 *
 * @param props - Bornes de la liste.
 * @returns La liste.
 */
function Authors(props: { minItems?: number; maxItems?: number }): React.ReactElement {
  return (
    <RHFFieldArray<IForm, "authors">
      name="authors"
      label="Auteurs"
      createItem={() => ({ name: "" })}
      emptyText="Aucun auteur."
      renderItem={({ index }) => (
        <RHFTextField name={`authors.${index}.name`} label={`Auteur ${index + 1}`} />
      )}
      {...props}
    />
  );
}

describe("RHFFieldArray", () => {
  it("ajoute et supprime des éléments", async () => {
    const { user, form } = renderInForm(<Authors />, { defaultValues: { authors: [] } });
    expect(screen.getByRole("group", { name: "Auteurs" })).toHaveTextContent("Aucun auteur.");
    await user.click(screen.getByRole("button", { name: "Ajouter" }));
    await user.type(screen.getByRole("textbox", { name: "Auteur 1" }), "Hugo");
    await user.click(screen.getByRole("button", { name: "Ajouter" }));
    expect(form().getValues("authors")).toEqual([{ name: "Hugo" }, { name: "" }]);
    await user.click(screen.getByRole("button", { name: "Supprimer l'élément 1" }));
    expect(form().getValues("authors")).toEqual([{ name: "" }]);
    expect(screen.queryByText("Aucun auteur.")).not.toBeInTheDocument();
  });

  it("bloque la suppression sous le minimum et l'ajout au-delà du maximum", () => {
    renderInForm(<Authors minItems={1} maxItems={2} />, {
      defaultValues: { authors: [{ name: "A" }, { name: "B" }] },
    });
    expect(screen.getByRole("button", { name: "Ajouter" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Supprimer l'élément 1" })).toBeEnabled();
  });

  it("affiche l'erreur de la liste", async () => {
    const schema = z.object({
      authors: z.array(z.object({ name: z.string() })).min(1, "Au moins un auteur."),
    });
    const { user } = renderInForm(<Authors />, { defaultValues: { authors: [] }, schema });
    await user.click(screen.getByRole("button", { name: "Envoyer" }));
    expect(await screen.findByText("Au moins un auteur.")).toBeInTheDocument();
  });

  it("masque l'ajout et la suppression en mode consultation", () => {
    renderInForm(<Authors />, {
      defaultValues: { authors: [{ name: "Hugo" }] },
      formProps: { mode: "view" },
    });
    expect(screen.queryByRole("button", { name: "Ajouter" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Supprimer l'élément 1" })).not.toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Auteur 1" })).toHaveAttribute("readonly");
  });

  it("désactive l'ajout et la suppression quand les champs sont désactivés", () => {
    renderInForm(<Authors />, {
      defaultValues: { authors: [{ name: "Hugo" }] },
      formProps: { fieldDefaults: { disabled: true } },
    });
    expect(screen.getByRole("button", { name: "Ajouter" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Supprimer l'élément 1" })).toBeDisabled();
  });
});
