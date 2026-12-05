import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderInForm } from "../../test-utils";
import { RHFNumberField } from "./rhf-number-field";

describe("RHFNumberField", () => {
  it("enregistre un nombre et accepte la virgule décimale", async () => {
    const { user, form } = renderInForm(<RHFNumberField name="weight" label="Poids" unit="kg" />, {
      defaultValues: { weight: null },
    });
    const input = screen.getByRole("textbox", { name: "Poids" });
    expect(input).toHaveAttribute("inputmode", "decimal");
    expect(screen.getByText("kg")).toBeInTheDocument();
    await user.type(input, "12,5");
    expect(form().getValues("weight")).toBe(12.5);
    await user.clear(input);
    expect(form().getValues("weight")).toBeNull();
  });

  it("borne et arrondit la valeur à la sortie du champ", async () => {
    const { user, form } = renderInForm(
      <RHFNumberField name="count" label="Pages" min={1} max={500} decimals={0} />,
      { defaultValues: { count: 10 } },
    );
    const input = screen.getByRole("textbox", { name: "Pages" });
    expect(input).toHaveValue("10");
    expect(input).toHaveAttribute("inputmode", "numeric");
    await user.clear(input);
    await user.type(input, "900,4");
    await user.tab();
    expect(form().getValues("count")).toBe(500);
    expect(input).toHaveValue("500");
    await user.clear(input);
    await user.type(input, "0");
    await user.tab();
    expect(form().getValues("count")).toBe(1);
  });

  it("garde le texte saisi pendant la frappe et suit une réinitialisation", async () => {
    const { user, form } = renderInForm(<RHFNumberField name="price" label="Prix" decimals={2} />, {
      defaultValues: { price: 3 },
    });
    const input = screen.getByRole("textbox", { name: "Prix" });
    await user.clear(input);
    await user.type(input, "4,");
    expect(input).toHaveValue("4,");
    await user.tab();
    expect(input).toHaveValue("4");
    form().setValue("price", 7.25);
    expect(await screen.findByDisplayValue("7,25")).toBe(input);
  });
});
