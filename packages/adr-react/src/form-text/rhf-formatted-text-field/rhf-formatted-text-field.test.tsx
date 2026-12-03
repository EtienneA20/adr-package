import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RHFFormattedTextField } from "./rhf-formatted-text-field";
import { renderInForm } from "../../test-utils";

const parse = (text: string): string => text.replace(/\W/g, "").toUpperCase();
const format = (value: string): string => value.replace(/(.{4})(?=.)/g, "$1-");

describe("RHFFormattedTextField", () => {
  it("enregistre la valeur extraite et remet en forme à la sortie du champ", async () => {
    const { user, form } = renderInForm(
      <RHFFormattedTextField
        name="ref"
        label="Référence"
        parse={parse}
        format={format}
        inputMode="text"
      />,
      { defaultValues: { ref: "" } },
    );
    const input = screen.getByRole("textbox", { name: "Référence" });
    await user.type(input, "ab12 cd34");
    expect(form().getValues("ref")).toBe("AB12CD34");
    expect(input).toHaveValue("ab12 cd34");
    await user.tab();
    expect(input).toHaveValue("AB12-CD34");
  });

  it("affiche la valeur initiale mise en forme", () => {
    renderInForm(
      <RHFFormattedTextField name="ref" label="Référence" parse={parse} format={format} />,
      {
        defaultValues: { ref: "ZZ99YY88" },
      },
    );
    expect(screen.getByRole("textbox", { name: "Référence" })).toHaveValue("ZZ99-YY88");
  });
});
