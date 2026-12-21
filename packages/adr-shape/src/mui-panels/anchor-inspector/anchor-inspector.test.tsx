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
    expect(screen.queryByRole("spinbutton")).not.toBeInTheDocument();
  });

  it("saisit la position de l'ancre en une commande annulable", async () => {
    const { store, user } = setup();
    const x = screen.getByRole("spinbutton", { name: "X" });
    expect(x).toHaveValue("10");
    expect(screen.getByRole("spinbutton", { name: "Y" })).toHaveValue("0");
    await user.clear(x);
    await user.type(x, "12,5{Enter}");
    expect(o1(store)?.position).toEqual({ x: 12.5, y: 0 });
    await user.clear(screen.getByRole("spinbutton", { name: "Y" }));
    await user.type(screen.getByRole("spinbutton", { name: "Y" }), "-1{Enter}");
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
    const length = within(outgoing).getByRole("spinbutton", { name: "Longueur" });
    await user.clear(length);
    await user.type(length, "4{Enter}");
    expect(o1(store)?.handleOut.x).toBeCloseTo(4, 9);
    const angle = within(outgoing).getByRole("spinbutton", { name: "Angle (°)" });
    await user.clear(angle);
    await user.type(angle, "90{Enter}");
    expect(o1(store)?.handleOut.x).toBeCloseTo(0, 9);
    expect(o1(store)?.handleOut.y).toBeCloseTo(4, 9);
    const incoming = screen.getByRole("group", { name: "Poignée entrante" });
    await user.clear(within(incoming).getByRole("spinbutton", { name: "Longueur" }));
    await user.type(within(incoming).getByRole("spinbutton", { name: "Longueur" }), "2{Enter}");
    expect(o1(store)?.handleIn.x).toBeCloseTo(2, 9);
  });

  it("verrouille l'ancre : ses champs passent en lecture seule", async () => {
    const { store, user } = setup();
    await user.click(screen.getByRole("switch", { name: "Verrouillée" }));
    expect(o1(store)?.locked).toBe(true);
    expect(screen.getByRole("spinbutton", { name: "X" })).toBeDisabled();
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
    expect(screen.queryByRole("spinbutton", { name: "X" })).not.toBeInTheDocument();
  });

  it("arrondit puis chanfreine un coin, et affiche un refus", async () => {
    const { store, user } = setup();
    const anchors = () => store.getState().editor.document.parts[0]?.contour.outer.anchors.length;
    await user.click(screen.getByRole("button", { name: "Arrondir" }));
    expect(anchors()).toBe(5);
    expect(store.getState().editor.history.past.at(-1)?.label).toBe("Arrondir");
    act(() => {
      store.undo();
      store.setSelection([{ kind: ESelectionKind.ANCHOR, partId: "a", anchorId: "o1" }]);
    });
    await user.click(screen.getByRole("button", { name: "Chanfreiner" }));
    expect(anchors()).toBe(5);
    act(() => {
      store.undo();
      store.setSelection([{ kind: ESelectionKind.ANCHOR, partId: "a", anchorId: "o1" }]);
    });
    const size = screen.getByRole("spinbutton", { name: "Dimension" });
    await user.clear(size);
    await user.type(size, "50{Enter}");
    await user.click(screen.getByRole("button", { name: "Arrondir" }));
    expect(anchors()).toBe(4);
    expect(screen.getByRole("region", { name: "Ancre" })).toHaveTextContent(/Impossible : /);
  });

  it("répète un trou en lignes et colonnes, puis sur un cercle", async () => {
    const { store, user } = setup();
    expect(screen.queryByRole("button", { name: "Répéter le trou" })).not.toBeInTheDocument();
    const holes = () => store.getState().editor.document.parts[0]?.contour.holes.length;
    act(() => {
      store.setSelection([{ kind: ESelectionKind.ANCHOR, partId: "a", anchorId: "h0" }]);
    });
    const columns = screen.getByRole("spinbutton", { name: "Colonnes" });
    await user.clear(columns);
    await user.type(columns, "2{Enter}");
    const step = screen.getByRole("spinbutton", { name: "Pas en X" });
    await user.clear(step);
    await user.type(step, "3{Enter}");
    await user.click(screen.getByRole("button", { name: "Répéter le trou" }));
    expect(holes()).toBe(2);
    expect(store.getState().editor.history.past.at(-1)?.label).toBe("Répéter le trou");
    await user.click(screen.getByRole("combobox", { name: "Disposition" }));
    await user.click(screen.getByRole("option", { name: "Sur un cercle" }));
    expect(screen.getByRole("spinbutton", { name: "Centre X" })).toHaveValue("5");
    const count = screen.getByRole("spinbutton", { name: "Nombre de trous" });
    await user.clear(count);
    await user.type(count, "1{Enter}");
    await user.click(screen.getByRole("button", { name: "Répéter le trou" }));
    expect(screen.getByRole("region", { name: "Ancre" })).toHaveTextContent(/Impossible : /);
    expect(holes()).toBe(2);
  });
});
