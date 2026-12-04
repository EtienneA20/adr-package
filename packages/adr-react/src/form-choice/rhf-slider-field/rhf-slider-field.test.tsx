import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderInForm } from "../../test-utils";
import { RHFSliderField } from "./rhf-slider-field";

describe("RHFSliderField", () => {
  it("nomme le curseur, annonce la valeur en texte et la modifie au clavier", async () => {
    const { user, form } = renderInForm(
      <RHFSliderField
        name="pages"
        label="Pages au plus"
        min={100}
        max={1000}
        step={100}
        formatValue={(v) => `${v} pages`}
        marks
      />,
      { defaultValues: { pages: 300 } },
    );
    const slider = screen.getByRole("slider", { name: "Pages au plus" });
    expect(slider).toHaveAttribute("aria-valuetext", "300 pages");
    // Sans mise en page dans jsdom, le clic calcule une position invalide : on passe au clavier.
    await user.tab();
    expect(slider).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(form().getValues("pages")).toBe(400);
  });

  it("part du minimum sans valeur et ignore la saisie en lecture seule", async () => {
    const { user, form } = renderInForm(<RHFSliderField name="v" label="Volume" readOnly />, {
      defaultValues: { v: null },
    });
    const slider = screen.getByRole("slider", { name: "Volume" });
    expect(slider).toHaveAttribute("aria-valuenow", "0");
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(form().getValues("v")).toBeNull();
  });
});
