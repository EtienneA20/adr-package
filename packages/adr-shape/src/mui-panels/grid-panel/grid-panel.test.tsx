import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderInEditor } from "../../mui-test-utils";
import { ELengthUnit } from "../../units";
import { GridPanel } from "./grid-panel";

describe("GridPanel", () => {
  it("règle la grille du document et son unité d'affichage", async () => {
    const { store, user } = renderInEditor(<GridPanel />);
    const spacing = screen.getByRole("spinbutton", { name: "Pas de la grille" });
    await user.clear(spacing);
    await user.type(spacing, "5{Enter}");
    const subdivisions = screen.getByRole("spinbutton", { name: "Subdivisions" });
    await user.clear(subdivisions);
    await user.type(subdivisions, "4,4{Enter}");
    expect(store.getState().editor.document.grid).toMatchObject({ spacing: 5, subdivisions: 4 });
    await user.click(screen.getByRole("combobox", { name: "Unité d'affichage" }));
    await user.click(screen.getByRole("option", { name: "Centimètres" }));
    expect(store.getState().editor.document.displayUnit).toBe(ELengthUnit.CENTIMETER);
    expect(screen.getByRole("spinbutton", { name: "Pas de la grille" })).toHaveValue("0,5");
  });

  it("règle l'aimantation, ses champs inactifs quand elle est coupée", async () => {
    const { store, user } = renderInEditor(<GridPanel />);
    const radius = screen.getByRole("spinbutton", { name: "Rayon d'aimantation (px)" });
    await user.clear(radius);
    await user.type(radius, "12{Enter}");
    const angle = screen.getByRole("spinbutton", { name: "Pas d'angle (°)" });
    expect(angle).toHaveValue("15");
    await user.clear(angle);
    await user.type(angle, "45{Enter}");
    expect(store.getState().snapping).toMatchObject({ radius: 12 });
    expect(store.getState().snapping.angleStep).toBeCloseTo(Math.PI / 4, 9);
    await user.click(screen.getByRole("switch", { name: "Aimantation" }));
    expect(store.getState().snapping.enabled).toBe(false);
    expect(screen.getByRole("spinbutton", { name: "Rayon d'aimantation (px)" })).toBeDisabled();
  });

  it("ajoute, place et supprime des repères", async () => {
    const { store, user } = renderInEditor(<GridPanel />);
    await user.click(screen.getByRole("button", { name: "Repère vertical" }));
    await user.click(screen.getByRole("button", { name: "Repère horizontal" }));
    const second = screen.getByRole("spinbutton", { name: "Repère 2, Y" });
    await user.clear(second);
    await user.type(second, "12,5{Enter}");
    expect(store.getState().rulerGuides).toMatchObject([
      { axis: "x", position: 0 },
      { axis: "y", position: 12.5 },
    ]);
    await user.click(screen.getByRole("button", { name: "Supprimer le repère 1" }));
    expect(store.getState().rulerGuides).toMatchObject([{ axis: "y", position: 12.5 }]);
  });
});
