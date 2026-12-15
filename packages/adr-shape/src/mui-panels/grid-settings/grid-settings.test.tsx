import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderInEditor } from "../../mui-test-utils";
import { ELengthUnit } from "../../units";
import { GridSettings } from "./grid-settings";

describe("GridSettings", () => {
  it("règle la grille du document et son unité d'affichage", async () => {
    const { store, user } = renderInEditor(<GridSettings />);
    const spacing = screen.getByRole("textbox", { name: "Pas de la grille" });
    await user.clear(spacing);
    await user.type(spacing, "5{Enter}");
    const subdivisions = screen.getByRole("textbox", { name: "Subdivisions" });
    await user.clear(subdivisions);
    await user.type(subdivisions, "4,4{Enter}");
    expect(store.getState().editor.document.grid).toMatchObject({ spacing: 5, subdivisions: 4 });
    await user.click(screen.getByRole("combobox", { name: "Unité d'affichage" }));
    await user.click(screen.getByRole("option", { name: "Centimètres" }));
    expect(store.getState().editor.document.displayUnit).toBe(ELengthUnit.CENTIMETER);
    expect(screen.getByRole("textbox", { name: "Pas de la grille" })).toHaveValue("0,5");
  });

  it("règle l'aimantation, ses champs inactifs quand elle est coupée", async () => {
    const { store, user } = renderInEditor(<GridSettings />);
    const radius = screen.getByRole("textbox", { name: "Rayon d'aimantation (px)" });
    await user.clear(radius);
    await user.type(radius, "12{Enter}");
    const angle = screen.getByRole("textbox", { name: "Pas d'angle (°)" });
    expect(angle).toHaveValue("15");
    await user.clear(angle);
    await user.type(angle, "45{Enter}");
    expect(store.getState().snapping).toMatchObject({ radius: 12 });
    expect(store.getState().snapping.angleStep).toBeCloseTo(Math.PI / 4, 9);
    await user.click(screen.getByRole("switch", { name: "Aimantation" }));
    expect(store.getState().snapping.enabled).toBe(false);
    expect(screen.getByRole("textbox", { name: "Rayon d'aimantation (px)" })).toBeDisabled();
  });
});
