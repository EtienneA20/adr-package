import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RHFCurrencyField } from "./rhf-currency-field";
import { renderInForm } from "../../test-utils";

describe("RHFCurrencyField", () => {
  it("affiche l'euro, arrondit à deux décimales et refuse les montants négatifs", async () => {
    const { user, form } = renderInForm(<RHFCurrencyField name="deposit" label="Caution" />, {
      defaultValues: { deposit: null },
    });
    expect(screen.getByText("€")).toBeInTheDocument();
    const input = screen.getByRole("textbox", { name: "Caution" });
    await user.type(input, "12,345");
    await user.tab();
    expect(form().getValues("deposit")).toBe(12.35);
    await user.clear(input);
    await user.type(input, "-5");
    await user.tab();
    expect(form().getValues("deposit")).toBe(0);
  });

  it("accepte un autre symbole et d'autres bornes", () => {
    renderInForm(<RHFCurrencyField name="price" label="Prix" symbol="$" decimals={0} min={-10} />, {
      defaultValues: { price: 3 },
    });
    expect(screen.getByText("$")).toBeInTheDocument();
  });
});
