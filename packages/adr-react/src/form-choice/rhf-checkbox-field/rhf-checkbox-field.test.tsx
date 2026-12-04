import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { z } from "zod";

import { renderInForm } from "../../test-utils";
import { RHFCheckboxField } from "./rhf-checkbox-field";

describe("RHFCheckboxField", () => {
  it("enregistre un booléen et affiche l'erreur du schéma", async () => {
    const { user, form } = renderInForm(
      <RHFCheckboxField
        name="terms"
        label="J'accepte le règlement"
        required
        helperText="Obligatoire"
      />,
      {
        defaultValues: { terms: false },
        schema: z.object({ terms: z.literal(true, { error: "Acceptation requise" }) }),
      },
    );
    const box = screen.getByRole("checkbox", { name: /J'accepte le règlement/ });
    expect(box).toHaveAccessibleDescription("Obligatoire");
    await user.click(screen.getByRole("button", { name: "Envoyer" }));
    expect(await screen.findByText("Acceptation requise")).toBeInTheDocument();
    await user.click(box);
    expect(form().getValues("terms")).toBe(true);
  });

  it("respecte la désactivation", () => {
    renderInForm(<RHFCheckboxField name="terms" label="Option" disabled />, {
      defaultValues: { terms: true },
    });
    expect(screen.getByRole("checkbox", { name: "Option" })).toBeDisabled();
    expect(screen.getByRole("checkbox", { name: "Option" })).toBeChecked();
  });
});
