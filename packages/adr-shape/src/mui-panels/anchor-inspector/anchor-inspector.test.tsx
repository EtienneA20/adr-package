import { act, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EShapeCommandType } from "../../command";
import type { IShapeDocument } from "../../document";
import { renderInEditor } from "../../mui-test-utils";
import { EAnchorKind, findPathOfAnchor, type IAnchor } from "../../path";
import type { IShapeEditorStore } from "../../react";
import { ESelectionKind } from "../../selection";
import { twoPartDocument } from "../../test-utils";
import { AnchorInspector } from "./anchor-inspector";

/**
 * Ancre `o1` de la pièce `a` dans l'état courant.
 *
 * @param store - Store de l'éditeur.
 * @returns L'ancre.
 */
function o1(store: IShapeEditorStore): IAnchor | undefined {
  const document: IShapeDocument = store.getState().editor.document;
  const part = document.parts.find((candidate) => candidate.id === "a");
  return part && findPathOfAnchor(part.contour, "o1")?.anchors.find((anchor) => anchor.id === "o1");
}

/**
 * Rend l'inspecteur, l'ancre `a/o1` sélectionnée.
 *
 * @returns Le rendu, le store et l'utilisateur.
 */
function setup() {
  const view = renderInEditor(<AnchorInspector />, { document: twoPartDocument() });
  act(() => {
    view.store.setSelection([{ kind: ESelectionKind.ANCHOR, partId: "a", anchorId: "o1" }]);
  });
  return view;
}

describe("AnchorInspector", () => {
  it("explique qu'il faut sélectionner une ancre", () => {
    const { store } = renderInEditor(<AnchorInspector />, { document: twoPartDocument() });
    const region = screen.getByRole("region", { name: "Ancre" });
    expect(region).toHaveTextContent("Sélectionnez une ancre pour saisir sa position.");
    act(() => {
      store.setSelection([{ kind: ESelectionKind.PART, partId: "a" }]);
    });
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("saisit la position de l'ancre en une commande annulable", async () => {
    const { store, user } = setup();
    const x = screen.getByRole("textbox", { name: "X" });
    expect(x).toHaveValue("10");
    expect(screen.getByRole("textbox", { name: "Y" })).toHaveValue("0");
    await user.clear(x);
    await user.type(x, "12,5{Enter}");
    expect(o1(store)?.position).toEqual({ x: 12.5, y: 0 });
    await user.clear(screen.getByRole("textbox", { name: "Y" }));
    await user.type(screen.getByRole("textbox", { name: "Y" }), "-1{Enter}");
    expect(o1(store)?.position).toEqual({ x: 12.5, y: -1 });
    expect(store.getState().editor.history.past.at(-1)?.label).toBe("Déplacer");
  });

  it("change le type de l'ancre puis règle ses poignées en polaire", async () => {
    const { store, user } = setup();
    expect(screen.queryByRole("group", { name: "Poignée entrante" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("combobox", { name: "Type" }));
    await user.click(screen.getByRole("option", { name: "Coin" }));
    expect(o1(store)?.kind).toBe(EAnchorKind.CORNER);
    const outgoing = screen.getByRole("group", { name: "Poignée sortante" });
    const length = within(outgoing).getByRole("textbox", { name: "Longueur" });
    await user.clear(length);
    await user.type(length, "4{Enter}");
    expect(o1(store)?.handleOut.x).toBeCloseTo(4, 9);
    const angle = within(outgoing).getByRole("textbox", { name: "Angle (°)" });
    await user.clear(angle);
    await user.type(angle, "90{Enter}");
    expect(o1(store)?.handleOut.x).toBeCloseTo(0, 9);
    expect(o1(store)?.handleOut.y).toBeCloseTo(4, 9);
    const incoming = screen.getByRole("group", { name: "Poignée entrante" });
    await user.clear(within(incoming).getByRole("textbox", { name: "Longueur" }));
    await user.type(within(incoming).getByRole("textbox", { name: "Longueur" }), "2{Enter}");
    expect(o1(store)?.handleIn.x).toBeCloseTo(2, 9);
  });

  it("verrouille l'ancre : ses champs passent en lecture seule", async () => {
    const { store, user } = setup();
    await user.click(screen.getByRole("switch", { name: "Verrouillée" }));
    expect(o1(store)?.locked).toBe(true);
    expect(screen.getByRole("textbox", { name: "X" })).toBeDisabled();
    expect(screen.getByRole("combobox", { name: "Type" })).toHaveAttribute("aria-disabled", "true");
    act(() => {
      store.execute({ type: EShapeCommandType.SET_PART_LOCKED, partId: "a", locked: true });
    });
    expect(screen.getByRole("switch", { name: "Verrouillée" })).toBeDisabled();
  });

  it("se vide quand l'ancre sélectionnée disparaît", () => {
    const { store } = setup();
    act(() => {
      store.setSelection([{ kind: ESelectionKind.ANCHOR, partId: "a", anchorId: "zz" }]);
    });
    expect(screen.queryByRole("textbox", { name: "X" })).not.toBeInTheDocument();
  });
});
