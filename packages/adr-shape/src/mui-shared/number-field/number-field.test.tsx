import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SHAPE_UI_LOCALE_EN, ShapeUiLocaleProvider } from "../../mui-theme";
import { ELengthUnit } from "../../units";
import { type INumberFieldProps, NumberField } from "./number-field";

/**
 * Rend un champ numérique.
 *
 * @param props - Props remplacées.
 * @returns Le champ, l'utilisateur et le rappel de validation.
 */
function setup(props: Partial<INumberFieldProps> = {}) {
  const onCommit = vi.fn();
  const user = userEvent.setup();
  const view = render(<NumberField label="Largeur" value={12.5} onCommit={onCommit} {...props} />);
  return { field: screen.getByRole("spinbutton", { name: "Largeur" }), user, onCommit, ...view };
}

describe("NumberField", () => {
  it("affiche la valeur avec la virgule et l'unité", () => {
    const { field } = setup({ unit: ELengthUnit.CENTIMETER });
    expect(field).toHaveValue("1,25");
    expect(field).toHaveAttribute("inputmode", "decimal");
    expect(screen.getByText("cm")).toBeInTheDocument();
  });

  it("valide sur Entrée, en millimètres, accepte le point", async () => {
    const { field, user, onCommit } = setup({ unit: ELengthUnit.CENTIMETER });
    await user.clear(field);
    await user.type(field, "3.5{Enter}");
    expect(onCommit).toHaveBeenCalledExactlyOnceWith(35);
    expect(field).toHaveValue("1,25");
  });

  it("valide à la sortie du champ, ramène aux bornes, ignore une valeur inchangée", async () => {
    const { field, user, onCommit } = setup({ min: 0, max: 20, suffix: "°" });
    await user.clear(field);
    await user.type(field, "-4");
    await user.tab();
    expect(onCommit).toHaveBeenLastCalledWith(0);
    await user.clear(field);
    await user.type(field, "12,5");
    await user.tab();
    expect(onCommit).toHaveBeenCalledTimes(1);
    expect(screen.getByText("°")).toBeInTheDocument();
  });

  it("signale une saisie illisible sans la valider, Échap rétablit", async () => {
    const { field, user, onCommit } = setup();
    await user.clear(field);
    await user.type(field, "abc");
    await user.tab();
    expect(onCommit).not.toHaveBeenCalled();
    expect(field).toHaveAttribute("aria-invalid", "true");
    expect(field).toHaveAccessibleDescription("Saisissez un nombre.");
    await user.click(field);
    await user.keyboard("{Escape}");
    expect(field).toHaveValue("12,5");
    await user.clear(field);
    await user.tab();
    expect(onCommit).not.toHaveBeenCalled();
  });

  it("suit le séparateur décimal de la locale", () => {
    render(
      <ShapeUiLocaleProvider locale={SHAPE_UI_LOCALE_EN}>
        <NumberField label="Width" value={2.25} decimals={1} onCommit={vi.fn()} disabled />
      </ShapeUiLocaleProvider>,
    );
    expect(screen.getByRole("spinbutton", { name: "Width" })).toHaveValue("2.3");
    expect(screen.getByRole("spinbutton", { name: "Width" })).toBeDisabled();
  });
});
