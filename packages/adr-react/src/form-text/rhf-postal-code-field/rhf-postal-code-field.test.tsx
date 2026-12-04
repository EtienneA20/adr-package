import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderInForm } from "../../test-utils";
import { RHFPostalCodeField } from "./rhf-postal-code-field";

describe("RHFPostalCodeField", () => {
  it("n'enregistre que cinq chiffres", async () => {
    const { user, form } = renderInForm(<RHFPostalCodeField name="cp" label="Code postal" />, {
      defaultValues: { cp: "" },
    });
    const input = screen.getByRole("textbox", { name: "Code postal" });
    expect(input).toHaveAttribute("autocomplete", "postal-code");
    await user.type(input, "75 0a01");
    await user.tab();
    expect(form().getValues("cp")).toBe("75001");
    expect(input).toHaveValue("75001");
  });
});
