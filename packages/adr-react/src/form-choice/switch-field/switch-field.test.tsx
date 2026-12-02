import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SwitchField } from "./switch-field";
import { renderInForm } from "../../test-utils";

describe("SwitchField", () => {
  it("bascule un booléen", async () => {
    const { user, form } = renderInForm(
      <SwitchField
        name="reminders"
        label="Rappels par e-mail"
        helperText="Trois jours avant l'échéance"
      />,
      { defaultValues: { reminders: false } },
    );
    const toggle = screen.getByRole("switch", { name: "Rappels par e-mail" });
    expect(toggle).toHaveAccessibleDescription("Trois jours avant l'échéance");
    await user.click(toggle);
    expect(form().getValues("reminders")).toBe(true);
  });
});
