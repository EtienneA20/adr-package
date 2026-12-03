import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RHFSelectField } from "./rhf-select-field";
import { renderInForm } from "../../test-utils";

const durations = [
  { value: 14, label: "2 semaines" },
  { value: 28, label: "4 semaines" },
  { value: 56, label: "8 semaines", disabled: true },
];

describe("RHFSelectField", () => {
  it("enregistre la valeur de l'option choisie, en conservant son type", async () => {
    const { user, form } = renderInForm(
      <RHFSelectField name="days" label="Durée" options={durations} />,
      {
        defaultValues: { days: null },
      },
    );
    await user.click(screen.getByRole("combobox", { name: "Durée" }));
    const listbox = screen.getByRole("listbox");
    expect(within(listbox).getByRole("option", { name: "8 semaines" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await user.click(within(listbox).getByRole("option", { name: "4 semaines" }));
    expect(form().getValues("days")).toBe(28);
    expect(screen.getByRole("combobox", { name: "Durée" })).toHaveTextContent("4 semaines");
  });

  it("revient à null avec l'option vide", async () => {
    const { user, form } = renderInForm(
      <RHFSelectField name="days" label="Durée" options={durations} emptyLabel="Indifférent" />,
      { defaultValues: { days: 14 } },
    );
    await user.click(screen.getByRole("combobox", { name: "Durée" }));
    await user.click(screen.getByRole("option", { name: "Indifférent" }));
    expect(form().getValues("days")).toBeNull();
  });
});
