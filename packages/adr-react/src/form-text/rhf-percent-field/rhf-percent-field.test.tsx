import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderInForm } from "../../test-utils";
import { RHFPercentField } from "./rhf-percent-field";

describe("RHFPercentField", () => {
  it("borne la valeur entre 0 et 100 par défaut", async () => {
    const { user, form } = renderInForm(<RHFPercentField name="rate" label="Remise" />, {
      defaultValues: { rate: null },
    });
    expect(screen.getByText("%")).toBeInTheDocument();
    await user.type(screen.getByRole("textbox", { name: "Remise" }), "120");
    await user.tab();
    expect(form().getValues("rate")).toBe(100);
  });

  it("accepte d'autres bornes", async () => {
    const { user, form } = renderInForm(
      <RHFPercentField name="rate" label="Évolution" min={-50} max={200} />,
      {
        defaultValues: { rate: null },
      },
    );
    await user.type(screen.getByRole("textbox", { name: "Évolution" }), "150");
    await user.tab();
    expect(form().getValues("rate")).toBe(150);
  });
});
