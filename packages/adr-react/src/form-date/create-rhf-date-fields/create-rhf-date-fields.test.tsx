import { screen } from "@testing-library/react";
import { describe, expect, expectTypeOf, it } from "vitest";

import { renderInForm } from "../../test-utils";
import { RHFDatePickerField } from "../rhf-date-picker-field";
import { RHFTimePickerField } from "../rhf-time-picker-field";
import { createRHFDateFields } from "./create-rhf-date-fields";

interface ITodoFormValues {
  title: string;
  dueDate: string | null;
  reminder: { at: string | null };
}

const fields = createRHFDateFields<ITodoFormValues>()({ RHFDatePickerField, RHFTimePickerField });

describe("createRHFDateFields", () => {
  it("renvoie les composants passés, sans les modifier", () => {
    expect(fields.RHFDatePickerField).toBe(RHFDatePickerField);
    expect(Object.keys(fields)).toEqual(["RHFDatePickerField", "RHFTimePickerField"]);
  });

  it("rend un champ de date utilisable sans générique explicite", () => {
    const { RHFDatePickerField: DueDateField } = fields;
    renderInForm(<DueDateField name="dueDate" label="Échéance" />, {
      defaultValues: { dueDate: "2026-12-24" },
    });
    expect(screen.getByRole("group", { name: "Échéance" })).toHaveTextContent("24/12/2026");
  });

  it("limite name aux chemins du formulaire et refuse un champ inconnu", () => {
    type DueDateProps = Parameters<typeof fields.RHFDatePickerField>[0];
    expectTypeOf<"dueDate">().toExtend<DueDateProps["name"]>();
    expectTypeOf<"reminder.at">().toExtend<DueDateProps["name"]>();
    expectTypeOf<"inconnu">().not.toExtend<DueDateProps["name"]>();
    expectTypeOf(fields).not.toHaveProperty("RHFDateRangePickerField");

    // @ts-expect-error -- un composant qui n'est pas un champ de date est refusé.
    createRHFDateFields<ITodoFormValues>()({ Autre: () => null });
  });
});
