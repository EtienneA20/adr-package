import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PostalCodeField } from "./postal-code-field";
import { renderInForm } from "../../test-utils";

describe("PostalCodeField", () => {
  it("n'enregistre que cinq chiffres", async () => {
    const { user, form } = renderInForm(<PostalCodeField name="cp" label="Code postal" />, {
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
