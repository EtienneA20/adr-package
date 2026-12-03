import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RHFEmailField } from "./rhf-email-field";
import { renderInForm } from "../../test-utils";

describe("RHFEmailField", () => {
  it("propose le clavier e-mail et retire les espaces à la sortie du champ", async () => {
    const { user, form } = renderInForm(<RHFEmailField name="email" label="Adresse e-mail" />, {
      defaultValues: { email: "" },
    });
    const input = screen.getByRole("textbox", { name: "Adresse e-mail" });
    expect(input).toHaveAttribute("type", "email");
    expect(input).toHaveAttribute("autocomplete", "email");
    await user.type(input, "  lecteur@exemple.fr ");
    await user.tab();
    expect(form().getValues("email")).toBe("lecteur@exemple.fr");
  });

  it("accepte un autre indice de saisie automatique et ne change pas une saisie propre", async () => {
    const { user, form } = renderInForm(
      <RHFEmailField name="login" label="Identifiant" autoComplete="username" />,
      { defaultValues: { login: "a@b.fr" } },
    );
    const input = screen.getByRole("textbox", { name: "Identifiant" });
    expect(input).toHaveAttribute("autocomplete", "username");
    await user.click(input);
    await user.tab();
    expect(form().getValues("login")).toBe("a@b.fr");
  });
});
