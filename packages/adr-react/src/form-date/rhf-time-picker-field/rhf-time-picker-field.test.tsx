import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RHFTimePickerField } from "./rhf-time-picker-field";
import { renderInForm } from "../../test-utils";

describe("RHFTimePickerField", () => {
  it("enregistre l'heure HH:mm sur 24 heures", async () => {
    const { user, form } = renderInForm(
      <RHFTimePickerField
        name="t"
        label="Ouverture"
        minTime="08:00"
        maxTime="20:00"
        minutesStep={15}
      />,
      { defaultValues: { t: "09:30" } },
    );
    expect(screen.getByRole("group", { name: "Ouverture" })).toHaveTextContent("09:30");
    await user.click(screen.getByRole("spinbutton", { name: "Heures" }));
    await user.keyboard("14");
    expect(form().getValues("t")).toBe("14:30");
  });

  it("signale une heure hors bornes", async () => {
    const { user } = renderInForm(
      <RHFTimePickerField name="t" label="Ouverture" maxTime="20:00" />,
      {
        defaultValues: { t: "10:00" },
      },
    );
    await user.click(screen.getByRole("spinbutton", { name: "Heures" }));
    await user.keyboard("22");
    expect(await screen.findByText("Heure postérieure à l'heure maximale.")).toBeInTheDocument();
  });
});
