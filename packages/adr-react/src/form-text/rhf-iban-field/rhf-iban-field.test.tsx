import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RHFIbanField } from "./rhf-iban-field";
import { renderInForm } from "../../test-utils";

describe("RHFIbanField", () => {
  it("enregistre l'IBAN compact en majuscules et le présente par groupes de quatre", async () => {
    const { user, form } = renderInForm(<RHFIbanField name="iban" label="IBAN" />, {
      defaultValues: { iban: "" },
    });
    const input = screen.getByRole("textbox", { name: "IBAN" });
    await user.type(input, "fr76 3000-6000 0112 3456 7890 189");
    await user.tab();
    expect(form().getValues("iban")).toBe("FR7630006000011234567890189");
    expect(input).toHaveValue("FR76 3000 6000 0112 3456 7890 189");
  });
});
