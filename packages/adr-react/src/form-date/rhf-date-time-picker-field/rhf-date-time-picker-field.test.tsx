import { screen } from "@testing-library/react";
import dayjs from "dayjs";
import { describe, expect, it } from "vitest";

import { renderInForm } from "../../test-utils";
import { RHFDateTimePickerField } from "./rhf-date-time-picker-field";

describe("RHFDateTimePickerField", () => {
  it("enregistre un texte ISO 8601 avec décalage horaire", async () => {
    const { user, form } = renderInForm(
      <RHFDateTimePickerField
        name="at"
        label="Début"
        minDateTime="2026-01-01T00:00:00Z"
        maxDateTime="2027-01-01T00:00:00Z"
        minutesStep={5}
      />,
      { defaultValues: { at: dayjs("2026-03-10T14:30").format() } },
    );
    expect(screen.getByRole("group", { name: "Début" })).toHaveTextContent("10/03/2026 14:30");
    await user.click(screen.getByRole("spinbutton", { name: "Jour" }));
    await user.keyboard("12");
    const value: string = form().getValues("at");
    expect(value).toMatch(/^2026-03-12T14:30:00[+-]\d{2}:\d{2}$/);
    expect(dayjs(value).isSame(dayjs("2026-03-12T14:30"))).toBe(true);
  });

  it("enregistre null sans valeur", () => {
    const { form } = renderInForm(
      <RHFDateTimePickerField name="at" label="Début" disablePast disableFuture />,
      {
        defaultValues: { at: null },
      },
    );
    expect(form().getValues("at")).toBeNull();
  });
});
