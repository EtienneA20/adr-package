import { act, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EShapeCommandType } from "../../command";
import { renderInEditor } from "../../mui-test-utils";
import { ESelectionKind } from "../../selection";
import { twoPartDocument } from "../../test-utils";
import { SelectionInspector } from "./selection-inspector";

/**
 * Rend l'inspecteur, la pièce `a` sélectionnée.
 *
 * @returns Le rendu, le store et l'utilisateur.
 */
function setup() {
  const view = renderInEditor(<SelectionInspector />, { document: twoPartDocument() });
  act(() => {
    view.store.setSelection([{ kind: ESelectionKind.PART, partId: "a" }]);
  });
  return view;
}

describe("SelectionInspector", () => {
  it("explique que rien n'est sélectionné", () => {
    renderInEditor(<SelectionInspector />);
    expect(screen.getByRole("region", { name: "Sélection" })).toHaveTextContent(
      "Rien n'est sélectionné.",
    );
  });

  it("déplace la sélection de la distance saisie", async () => {
    const { store, user } = setup();
    expect(screen.getByText("1 élément sélectionné")).toBeInTheDocument();
    await user.type(screen.getByRole("spinbutton", { name: "Déplacement X" }), "5{Enter}");
    await user.clear(screen.getByRole("spinbutton", { name: "Déplacement Y" }));
    await user.type(screen.getByRole("spinbutton", { name: "Déplacement Y" }), "-2{Enter}");
    await user.click(screen.getByRole("button", { name: "Déplacer" }));
    const part = store.getState().editor.document.parts[0];
    expect(part?.placement).toMatchObject({ position: { x: 25, y: -2 } });
    expect(store.getState().editor.history.past.at(-1)?.label).toBe("Déplacer");
  });

  it("duplique la sélection et sélectionne la copie", async () => {
    const { store, user } = setup();
    await user.click(screen.getByRole("button", { name: "Dupliquer" }));
    const { editor, selection } = store.getState();
    expect(editor.document.parts).toHaveLength(3);
    expect(selection).toEqual([
      { kind: ESelectionKind.PART, partId: editor.document.parts[2]?.id },
    ]);
  });

  it("supprime la sélection, ou annonce qu'il n'y a rien à faire", async () => {
    const { store, user } = setup();
    act(() => {
      store.setSelection([{ kind: ESelectionKind.PART, partId: "b" }]);
    });
    await user.click(screen.getByRole("button", { name: "Supprimer" }));
    expect(store.getState().editor.document.parts.map((part) => part.id)).toEqual(["a"]);
    act(() => {
      store.execute({ type: EShapeCommandType.SET_PART_LOCKED, partId: "a", locked: true });
      store.setSelection([{ kind: ESelectionKind.PART, partId: "a" }]);
    });
    await user.click(screen.getByRole("button", { name: "Déplacer" }));
    expect(store.getState().announcement).toBe("Rien à faire");
  });

  it("copie, coupe et colle des pièces, et compte au pluriel", async () => {
    const { store, user } = setup();
    expect(screen.getByRole("button", { name: "Coller" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Copier" }));
    await user.click(screen.getByRole("button", { name: "Coller" }));
    expect(store.getState().editor.document.parts).toHaveLength(3);
    await user.click(screen.getByRole("button", { name: "Couper" }));
    expect(store.getState().editor.document.parts).toHaveLength(2);
    act(() => {
      store.setSelection([
        { kind: ESelectionKind.ANCHOR, partId: "a", anchorId: "o0" },
        { kind: ESelectionKind.ANCHOR, partId: "a", anchorId: "o1" },
      ]);
    });
    expect(screen.getByText("2 éléments sélectionnés")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copier" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Dupliquer" })).toBeDisabled();
  });
});
