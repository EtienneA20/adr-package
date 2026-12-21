import { act, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EShapeCommandType } from "../../command";
import { measureDimension } from "../../dimension";
import { EDimensionDrive } from "../../document";
import { renderInEditor } from "../../mui-test-utils";
import type { IShapeEditorStore } from "../../react";
import { twoPartDocument } from "../../test-utils";
import { DimensionPanel } from "./dimension-panel";

/**
 * Valeur d'une cote dans l'état courant.
 *
 * @param store - Store de l'éditeur.
 * @param id - Identifiant de la cote.
 * @returns La valeur mesurée.
 */
function valueOf(store: IShapeEditorStore, id: string): number {
  const { document } = store.getState().editor;
  const dimension = document.dimensions.find((candidate) => candidate.id === id);
  if (!dimension) throw new Error(`cote ${id} attendue`);
  return measureDimension(document, dimension);
}

describe("DimensionPanel", () => {
  it("explique qu'il n'y a aucune cote", () => {
    renderInEditor(<DimensionPanel />, { document: twoPartDocument() });
    expect(screen.getByRole("region", { name: "Cotes" })).toHaveTextContent("Aucune cote.");
  });

  it("saisit la valeur d'une cote pilotante", async () => {
    const { store, user } = renderInEditor(<DimensionPanel />);
    const field = screen.getByRole("spinbutton", { name: "Cote 1" });
    expect(field).toHaveValue("10");
    await user.clear(field);
    await user.type(field, "14{Enter}");
    expect(valueOf(store, "longueur")).toBeCloseTo(14, 9);
    expect(screen.getByRole("spinbutton", { name: "Cote 6" })).toBeDisabled();
  });

  it("annonce une valeur refusée sans la lever", async () => {
    const { store, user } = renderInEditor(<DimensionPanel />);
    const field = screen.getByRole("spinbutton", { name: "Cote 1" });
    await user.clear(field);
    await user.type(field, "0{Enter}");
    const refusal = "Valeur refusée : elle doit être supérieure à 0.";
    expect(store.getState().announcement).toBe(refusal);
    expect(screen.getByRole("region", { name: "Cotes" })).toHaveTextContent(refusal);
    expect(valueOf(store, "longueur")).toBeCloseTo(10, 9);
    await user.clear(field);
    await user.type(field, "12{Enter}");
    expect(valueOf(store, "longueur")).toBeCloseTo(12, 9);
    expect(screen.getByRole("region", { name: "Cotes" })).not.toHaveTextContent(refusal);
  });

  it("affiche sous la ligne le refus du cœur", async () => {
    const { store, user } = renderInEditor(<DimensionPanel />);
    act(() => {
      store.execute({ type: EShapeCommandType.SET_PART_LOCKED, partId: "a", locked: true });
    });
    const field = screen.getByRole("spinbutton", { name: "Cote 1" });
    await user.clear(field);
    await user.type(field, "14{Enter}");
    const [first] = screen.getAllByRole("listitem");
    expect(first).toHaveTextContent(/Impossible : /);
    expect(valueOf(store, "longueur")).toBeCloseTo(10, 9);
  });

  it("change le mode de saisie et supprime une cote", async () => {
    const { store, user } = renderInEditor(<DimensionPanel />);
    const [first] = screen.getAllByRole("listitem");
    if (!first) throw new Error("ligne attendue");
    await user.click(within(first).getByRole("combobox", { name: "Saisie" }));
    await user.click(screen.getByRole("option", { name: "Lecture seule" }));
    expect(store.getState().editor.document.dimensions[0]?.drive).toBe(EDimensionDrive.NONE);
    await user.click(screen.getByRole("button", { name: "Supprimer la cote Cote 1" }));
    expect(
      store.getState().editor.document.dimensions.map((dimension) => dimension.id),
    ).not.toContain("longueur");
  });
});
