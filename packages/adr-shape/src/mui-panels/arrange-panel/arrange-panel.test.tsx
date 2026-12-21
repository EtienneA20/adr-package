import { act, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EShapeCommandType } from "../../command";
import { renderInEditor } from "../../mui-test-utils";
import type { IShapeEditorStore } from "../../react";
import { ESelectionKind } from "../../selection";
import { dimensionDocument } from "../../test-utils";
import { ArrangePanel } from "./arrange-panel";

/**
 * Rend le panneau, des pièces sélectionnées.
 *
 * @param partIds - Pièces à sélectionner.
 * @returns Le rendu, le store et l'utilisateur.
 */
function setup(...partIds: readonly string[]) {
  const view = renderInEditor(<ArrangePanel />, { document: dimensionDocument() });
  act(() => {
    view.store.setSelection(partIds.map((partId) => ({ kind: ESelectionKind.PART, partId })));
  });
  return view;
}

/**
 * Position d'une pièce.
 *
 * @param store - Store de l'éditeur.
 * @param index - Rang de la pièce.
 * @returns Son placement.
 */
const placement = (store: IShapeEditorStore, index: number) =>
  store.getState().editor.document.parts[index]?.placement;

describe("ArrangePanel", () => {
  it("explique qu'il faut sélectionner quelque chose", () => {
    setup();
    const region = screen.getByRole("region", { name: "Arrangement" });
    expect(region).toHaveTextContent("Sélectionnez des pièces ou des ancres pour les arranger.");
    expect(within(region).queryByRole("button")).not.toBeInTheDocument();
  });

  it("n'active que ce que permet la sélection", () => {
    setup("a");
    expect(screen.getByRole("button", { name: "Aligner à gauche" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Répartir en largeur" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Réunir" })).toBeDisabled();
    expect(screen.getByText(/Sélectionnez au moins deux pièces/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tourner de 90° à gauche" })).toBeEnabled();
  });

  it("aligne deux pièces en une entrée d'historique annoncée", async () => {
    const { store, user } = setup("a", "c");
    await user.click(screen.getByRole("button", { name: "Aligner à gauche" }));
    expect(placement(store, 2)).toMatchObject({ position: { x: 25 } });
    expect(store.getState().editor.history.past).toHaveLength(1);
    expect(store.getState().editor.history.past[0]?.label).toBe("Aligner à gauche");
    expect(store.getState().announcement).toBe("Aligner à gauche");
    await user.click(screen.getByRole("button", { name: "Aligner à gauche" }));
    expect(store.getState().announcement).toBe("Rien à faire");
  });

  it("répartit trois ancres, sans proposer de combiner", async () => {
    const { store, user } = setup();
    act(() => {
      store.execute({
        type: EShapeCommandType.MOVE_ANCHOR,
        partId: "a",
        anchorId: "o1",
        position: { x: 9, y: 2 },
      });
      store.setSelection(
        ["o0", "o1", "o2"].map((anchorId) => ({
          kind: ESelectionKind.ANCHOR,
          partId: "a",
          anchorId,
        })),
      );
    });
    expect(screen.queryByRole("button", { name: "Réunir" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Répartir en hauteur" }));
    const anchor = store.getState().editor.document.parts[0]?.contour.outer.anchors[1];
    expect(anchor?.position.y).toBeCloseTo(5, 9);
  });

  it("tourne de l'angle saisi et met à l'échelle", async () => {
    const { store, user } = setup("a");
    await user.click(screen.getByRole("button", { name: "Tourner de 90° à droite" }));
    expect(placement(store, 0)?.rotation).toBeCloseTo(-Math.PI / 2, 9);
    const angle = screen.getByRole("spinbutton", { name: "Angle" });
    await user.clear(angle);
    await user.type(angle, "90{Enter}");
    await user.click(screen.getByRole("button", { name: "Tourner" }));
    expect(placement(store, 0)?.rotation).toBeCloseTo(0, 9);
    await user.click(screen.getByRole("button", { name: "Redimensionner" }));
    const outer = store.getState().editor.document.parts[0]?.contour.outer.anchors;
    expect(Math.abs((outer?.[1]?.position.x ?? 0) - (outer?.[0]?.position.x ?? 0))).toBeCloseTo(20);
  });

  it("réunit deux pièces, puis affiche un refus", async () => {
    const { store, user } = setup("a", "b");
    await user.click(screen.getByRole("button", { name: "Partie commune" }));
    expect(screen.getByRole("region", { name: "Arrangement" })).toHaveTextContent(/Impossible : /);
    expect(store.getState().editor.document.parts).toHaveLength(3);
    await user.click(screen.getByRole("button", { name: "Réunir" }));
    expect(store.getState().editor.document.parts).toHaveLength(2);
    expect(screen.getByRole("region", { name: "Arrangement" })).not.toHaveTextContent(/Impossible/);
  });
});
