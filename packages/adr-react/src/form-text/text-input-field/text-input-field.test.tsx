import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { z } from "zod";

import { TextInputField } from "./text-input-field";
import { renderInForm } from "../../test-utils";

describe("TextInputField", () => {
  it("affiche le libellé, la valeur initiale et le texte d'aide, et met à jour la valeur", async () => {
    const { user, form } = renderInForm(
      <TextInputField name="title" label="Titre" helperText="Tel qu'imprimé" required />,
      { defaultValues: { title: "Dune" } },
    );
    const input = screen.getByRole("textbox", { name: "Titre" });
    expect(input).toHaveValue("Dune");
    expect(input).toBeRequired();
    expect(input).toHaveAccessibleDescription("Tel qu'imprimé");
    await user.clear(input);
    await user.type(input, "Germinal");
    expect(form().getValues("title")).toBe("Germinal");
  });

  it("remplace le texte d'aide par l'erreur", async () => {
    const { user } = renderInForm(<TextInputField name="title" label="Titre" helperText="Aide" />, {
      defaultValues: { title: "" },
      schema: z.object({ title: z.string().min(1, "Titre requis") }),
    });
    await user.click(screen.getByRole("button", { name: "Envoyer" }));
    expect(await screen.findByRole("textbox", { name: "Titre" })).toHaveAccessibleDescription(
      "Titre requis",
    );
    expect(screen.queryByText("Aide")).not.toBeInTheDocument();
  });

  it("limite la longueur et affiche le compteur", async () => {
    const { user } = renderInForm(
      <TextInputField name="code" label="Code" maxLength={5} showCounter autoComplete="off" />,
      { defaultValues: { code: "" } },
    );
    const input = screen.getByRole("textbox", { name: "Code" });
    expect(input).toHaveAttribute("maxlength", "5");
    await user.type(input, "ABCDEFG");
    expect(input).toHaveValue("ABCDE");
    expect(screen.getByText("5 / 5")).toBeInTheDocument();
  });

  it("affiche les contenus de début et de fin, et respecte la lecture seule", () => {
    renderInForm(
      <TextInputField name="price" label="Prix" startAdornment="≈" endAdornment="€" readOnly />,
      { defaultValues: { price: "12" } },
    );
    expect(screen.getByText("≈")).toBeInTheDocument();
    expect(screen.getByText("€")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Prix" })).toHaveAttribute("readonly");
  });

  it("désactive le champ", () => {
    renderInForm(<TextInputField name="title" label="Titre" disabled />, {
      defaultValues: { title: "" },
    });
    expect(screen.getByRole("textbox", { name: "Titre" })).toBeDisabled();
  });
});
