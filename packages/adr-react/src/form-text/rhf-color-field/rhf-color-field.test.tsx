import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RHFColorField } from "./rhf-color-field";
import { renderInForm } from "../../test-utils";

describe("RHFColorField", () => {
  it("normalise la saisie à la sortie du champ", async () => {
    const { user, form } = renderInForm(<RHFColorField name="color" label="Couleur" />, {
      defaultValues: { color: "" },
    });
    const input = screen.getByRole("textbox", { name: "Couleur" });
    await user.type(input, "E8735A");
    await user.tab();
    expect(form().getValues("color")).toBe("#e8735a");
    await user.clear(input);
    await user.type(input, "#ABC");
    await user.tab();
    expect(form().getValues("color")).toBe("#aabbcc");
  });

  it("laisse une saisie non reconnue (la validation reste celle du schéma)", async () => {
    const { user, form } = renderInForm(<RHFColorField name="color" label="Couleur" />, {
      defaultValues: { color: "" },
    });
    await user.type(screen.getByRole("textbox", { name: "Couleur" }), "rouge");
    await user.tab();
    expect(form().getValues("color")).toBe("rouge");
  });

  it("propose le sélecteur natif, synchronisé avec la valeur", () => {
    const { form } = renderInForm(
      <RHFColorField name="color" label="Couleur" pickerLabel="Palette" />,
      {
        defaultValues: { color: "#2160c4" },
      },
    );
    const picker = screen.getByLabelText("Palette");
    expect(picker).toHaveValue("#2160c4");
    // L'interaction avec un <input type="color"> natif n'est pas simulable par user-event.
    fireEvent.change(picker, { target: { value: "#2b7548" } });
    expect(form().getValues("color")).toBe("#2b7548");
  });

  it("désactive le sélecteur en lecture seule", () => {
    renderInForm(<RHFColorField name="color" label="Couleur" readOnly />, {
      defaultValues: { color: "oops" },
    });
    expect(screen.getByLabelText("Choisir la couleur")).toBeDisabled();
    expect(screen.getByLabelText("Choisir la couleur")).toHaveValue("#000000");
  });
});
