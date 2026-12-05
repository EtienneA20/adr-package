import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { z } from "zod";

import { renderInForm } from "../../test-utils";
import { RHFDatePickerField } from "./rhf-date-picker-field";

describe("RHFDatePickerField", () => {
  it("affiche la date en français et enregistre le texte AAAA-MM-JJ", async () => {
    const { user, form } = renderInForm(<RHFDatePickerField name="d" label="Parution" />, {
      defaultValues: { d: "2026-01-15" },
    });
    expect(screen.getByRole("group", { name: "Parution" })).toHaveTextContent("15/01/2026");
    await user.click(screen.getByRole("spinbutton", { name: "Jour" }));
    await user.keyboard("20");
    expect(form().getValues("d")).toBe("2026-01-20");
  });

  it("n'enregistre une date qu'une fois complète et signale les dates hors bornes", async () => {
    const { user, form } = renderInForm(
      <RHFDatePickerField
        name="d"
        label="Échéance"
        minDate="2026-01-10"
        maxDate="2026-12-31"
        views={["year", "month", "day"]}
      />,
      { defaultValues: { d: "" } },
    );
    await user.click(screen.getByRole("spinbutton", { name: "Jour" }));
    await user.keyboard("05");
    expect(form().getValues("d")).toBe("");
    await user.keyboard("012026");
    expect(form().getValues("d")).toBe("2026-01-05");
    expect(await screen.findByText("Date antérieure à la date minimale.")).toBeInTheDocument();
  });

  it("affiche l'erreur du schéma", async () => {
    const { user } = renderInForm(
      <RHFDatePickerField name="d" label="Parution" disableFuture disablePast />,
      {
        defaultValues: { d: "" },
        schema: z.object({ d: z.iso.date("Date requise") }),
      },
    );
    await user.click(screen.getByRole("button", { name: "Envoyer" }));
    expect(await screen.findByText("Date requise")).toBeInTheDocument();
  });
});
