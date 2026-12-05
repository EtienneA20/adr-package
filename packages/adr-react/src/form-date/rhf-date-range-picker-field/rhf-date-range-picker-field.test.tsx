import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderInForm } from "../../test-utils";
import { RHFDateRangePickerField } from "./rhf-date-range-picker-field";

describe("RHFDateRangePickerField", () => {
  it("regroupe les deux dates et enregistre l'intervalle", async () => {
    const { user, form } = renderInForm(
      <RHFDateRangePickerField name="period" label="Période" helperText="Dates incluses" />,
      { defaultValues: { period: { start: "2026-07-01", end: null } } },
    );
    const group = screen.getByRole("group", { name: "Période" });
    expect(group).toHaveTextContent("Dates incluses");
    const end = screen.getByRole("group", { name: "Au" });
    await user.click(within(end).getByRole("spinbutton", { name: "Jour" }));
    await user.keyboard("31082026");
    expect(form().getValues("period")).toEqual({ start: "2026-07-01", end: "2026-08-31" });
  });

  it("signale une fin antérieure au début", async () => {
    const { user } = renderInForm(
      <RHFDateRangePickerField
        name="period"
        label="Prêt"
        startLabel="Emprunté le"
        endLabel="Rendu le"
        minDate="2026-01-01"
        maxDate="2026-12-31"
      />,
      { defaultValues: { period: { start: "2026-07-10", end: "2026-07-20" } } },
    );
    await user.click(
      within(screen.getByRole("group", { name: "Rendu le" })).getByRole("spinbutton", {
        name: "Jour",
      }),
    );
    await user.keyboard("05");
    expect(await screen.findByText("Date antérieure à la date minimale.")).toBeInTheDocument();
  });

  it("lit une valeur absente comme un intervalle vide", () => {
    const { form } = renderInForm(<RHFDateRangePickerField name="period" label="Période" />, {
      defaultValues: { period: null },
    });
    expect(screen.getByRole("group", { name: "Du" })).toBeInTheDocument();
    expect(form().getValues("period")).toBeNull();
  });
});
