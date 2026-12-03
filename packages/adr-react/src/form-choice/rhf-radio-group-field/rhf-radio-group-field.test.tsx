import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RHFRadioGroupField } from "./rhf-radio-group-field";
import { renderInForm } from "../../test-utils";

const durations = [
  { value: 14, label: "2 semaines" },
  { value: 28, label: "4 semaines", description: "Adhérents seulement" },
];

describe("RHFRadioGroupField", () => {
  it("enregistre la valeur choisie en conservant son type", async () => {
    const { user, form } = renderInForm(
      <RHFRadioGroupField name="days" label="Durée du prêt" options={durations} />,
      { defaultValues: { days: null } },
    );
    expect(screen.getByRole("radiogroup")).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Durée du prêt" })).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: /4 semaines/ }));
    expect(form().getValues("days")).toBe(28);
    await user.keyboard("{ArrowUp}");
    expect(form().getValues("days")).toBe(14);
  });

  it("ignore les changements en lecture seule", async () => {
    const { user, form } = renderInForm(
      <RHFRadioGroupField name="days" label="Durée" options={durations} readOnly row />,
      { defaultValues: { days: 14 } },
    );
    expect(screen.getByRole("radio", { name: "2 semaines" })).toBeChecked();
    await user.click(screen.getByRole("radio", { name: /4 semaines/ }));
    expect(form().getValues("days")).toBe(14);
  });
});
