import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RHFRangeSliderField } from "./rhf-range-slider-field";
import { renderInForm } from "../../test-utils";

describe("RHFRangeSliderField", () => {
  it("nomme chaque poignée et enregistre l'intervalle", async () => {
    const { user, form } = renderInForm(
      <RHFRangeSliderField name="years" label="Parution" min={1800} max={2000} step={10} />,
      { defaultValues: { years: [1850, 1950] } },
    );
    const start = screen.getByRole("slider", { name: "Minimum" });
    expect(screen.getByRole("slider", { name: "Maximum" })).toHaveAttribute(
      "aria-valuenow",
      "1950",
    );
    // Sans mise en page dans jsdom, le clic calcule une position invalide : on passe au clavier.
    await user.tab();
    expect(start).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(form().getValues("years")).toEqual([1860, 1950]);
  });

  it("garde l'écart minimal en poussant l'autre poignée", async () => {
    const { user, form } = renderInForm(
      <RHFRangeSliderField
        name="r"
        label="Prix"
        min={0}
        max={100}
        minDistance={20}
        thumbLabels={["Prix min", "Prix max"]}
      />,
      { defaultValues: { r: [40, 60] } },
    );
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(form().getValues("r")).toEqual([41, 61]);
    await user.tab();
    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(form().getValues("r")).toEqual([39, 59]);
  });

  it("prend les bornes sans valeur et ignore la saisie en lecture seule", async () => {
    const { user, form } = renderInForm(<RHFRangeSliderField name="r" label="Plage" readOnly />, {
      defaultValues: { r: null },
    });
    expect(screen.getByRole("slider", { name: "Maximum" })).toHaveAttribute("aria-valuenow", "100");
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(form().getValues("r")).toBeNull();
  });
});
