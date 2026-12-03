import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RHFCheckboxGroupField } from "./rhf-checkbox-group-field";
import { renderInForm } from "../../test-utils";

const channels = [
  { value: "email", label: "E-mail" },
  { value: "sms", label: "SMS", description: "Numéro de portable requis" },
  { value: "mail", label: "Courrier", disabled: true },
];

describe("RHFCheckboxGroupField", () => {
  it("nomme le groupe et enregistre les options cochées dans leur ordre", async () => {
    const { user, form } = renderInForm(
      <RHFCheckboxGroupField name="channels" label="Prévenir par" options={channels} row />,
      { defaultValues: { channels: [] } },
    );
    expect(screen.getByRole("group", { name: "Prévenir par" })).toHaveTextContent(
      "Numéro de portable requis",
    );
    expect(screen.getByRole("checkbox", { name: "Courrier" })).toBeDisabled();
    await user.click(screen.getByRole("checkbox", { name: /SMS/ }));
    await user.click(screen.getByRole("checkbox", { name: "E-mail" }));
    expect(form().getValues("channels")).toEqual(["email", "sms"]);
    await user.click(screen.getByRole("checkbox", { name: /SMS/ }));
    expect(form().getValues("channels")).toEqual(["email"]);
  });

  it("traite une valeur qui n'est pas un tableau comme vide", () => {
    renderInForm(<RHFCheckboxGroupField name="channels" label="Canaux" options={channels} />, {
      defaultValues: { channels: "email" },
    });
    expect(screen.getByRole("checkbox", { name: "E-mail" })).not.toBeChecked();
  });
});
