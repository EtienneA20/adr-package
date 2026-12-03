import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RHFPhoneField } from "./rhf-phone-field";
import { renderInForm } from "../../test-utils";

describe("RHFPhoneField", () => {
  it("met en forme un numéro français à la sortie du champ", async () => {
    const { user, form } = renderInForm(<RHFPhoneField name="phone" label="Téléphone" />, {
      defaultValues: { phone: "" },
    });
    const input = screen.getByRole("textbox", { name: "Téléphone" });
    expect(input).toHaveAttribute("type", "tel");
    await user.type(input, "0612345678");
    await user.tab();
    expect(form().getValues("phone")).toBe("06 12 34 56 78");
  });

  it("laisse un numéro non reconnu, ou tout numéro si formatOnBlur vaut false", async () => {
    const { user, form } = renderInForm(
      <>
        <RHFPhoneField name="a" label="A" />
        <RHFPhoneField name="b" label="B" formatOnBlur={false} />
      </>,
      { defaultValues: { a: "+1 555 0100", b: "0612345678" } },
    );
    await user.click(screen.getByRole("textbox", { name: "A" }));
    await user.click(screen.getByRole("textbox", { name: "B" }));
    await user.tab();
    expect(form().getValues()).toEqual({ a: "+1 555 0100", b: "0612345678" });
  });
});
