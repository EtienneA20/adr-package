import { describe, expect, it } from "vitest";

import { findPart } from "../../document";
import { ESelectionKind } from "../../selection";
import { ESnapKind } from "../../snap";
import { type ITestPointerInput, pointerAt, twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { EEditorPreviewKind } from "../editor-preview";
import { createPointerController } from "../pointer-controller";
import { createShapeEditorStore, type ICreateShapeEditorStoreOptions } from "../shape-editor-store";

/** Vue des tests : 10 px par mm, origine du document en (0, 200) à l'écran. */
const VIEW = { zoom: 10, offset: vec2(0, 200) };

const partA = { kind: ESelectionKind.PART, partId: "a" } as const;
const partB = { kind: ESelectionKind.PART, partId: "b" } as const;

/**
 * Événement pointeur au point (x, y) du document.
 *
 * @param x - Abscisse (mm).
 * @param y - Ordonnée (mm).
 * @param changes - Champs à remplacer.
 * @returns L'événement.
 */
function at(x: number, y: number, changes?: Partial<ITestPointerInput>): ITestPointerInput {
  return pointerAt(VIEW, vec2(x, y), changes);
}

/**
 * Store et contrôleur de test, aimantation coupée par défaut.
 *
 * @param options - Options du store.
 * @returns Le store, le contrôleur et un glisser.
 */
function setup(options: ICreateShapeEditorStoreOptions = {}) {
  const store = createShapeEditorStore(twoPartDocument(), {
    viewport: VIEW,
    snapping: { enabled: false },
    ...options,
  });
  const controller = createPointerController(store);
  const drag = (from: ITestPointerInput, to: ITestPointerInput): void => {
    controller.down(from);
    controller.move(to);
    controller.up(to);
  };
  return { store, controller, drag };
}

/**
 * Position locale d'une ancre de la pièce `a`.
 *
 * @param store - Store.
 * @param index - Index de l'ancre dans le contour extérieur.
 * @returns La position.
 */
function anchorOfA(store: ReturnType<typeof setup>["store"], index: number) {
  return findPart(store.getState().editor.document, "a").contour.outer.anchors[index]?.position;
}

describe("selectGesture", () => {
  it("sélectionne une pièce et la déplace en une entrée d'historique", () => {
    const { store, drag } = setup();
    drag(at(22, 8), at(25, 9));
    expect(store.getState().selection).toEqual([partA]);
    const placement = findPart(store.getState().editor.document, "a").placement;
    expect(placement).toMatchObject({ position: vec2(23, 1) });
    expect(store.getState().editor.history.past).toHaveLength(1);
    expect(store.getState().editor.history.past[0]?.label).toBe("Déplacer");
  });

  it("déplace une ancre et l'annonce", () => {
    const { store, drag } = setup();
    drag(at(20, 10), at(19, 11));
    expect(anchorOfA(store, 3)).toEqual(vec2(-1, 11));
    expect(store.getState().announcement).toBe("Ancre 4 : x 19 mm, y 11 mm");
  });

  it("aimante le point saisi sur les cibles fixes, sauf avec Alt", () => {
    const { store, controller } = setup({ snapping: { kinds: [ESnapKind.ANCHOR] } });
    controller.down(at(20, 10));
    controller.move(at(30.3, 5.2));
    expect(store.getState().guides).toHaveLength(1);
    controller.up(at(30.3, 5.2));
    expect(anchorOfA(store, 3)).toEqual(vec2(10, 5));
    expect(store.getState().guides).toEqual([]);
    const free = setup({ snapping: { kinds: [ESnapKind.ANCHOR] } });
    free.drag(at(20, 10), at(30.3, 5.2, { alt: true }));
    expect(anchorOfA(free.store, 3)?.x).toBeCloseTo(10.3, 9);
    expect(free.store.getState().guides).toEqual([]);
  });

  it("ignore un mouvement sous le seuil ou nul", () => {
    const { store, controller } = setup();
    controller.down(at(22, 8));
    controller.move(at(22.1, 8));
    controller.move(at(22, 8, { screen: vec2(0, 0) }));
    controller.up(at(22, 8));
    expect(store.getState().editor.history.past).toHaveLength(0);
  });

  it("ne déplace pas une pièce ancrée", () => {
    const { store, drag } = setup();
    drag(at(32, 2), at(33, 3));
    expect(store.getState().selection).toEqual([partB]);
    expect(store.getState().editor.history.past).toHaveLength(0);
  });

  it("ajoute ou retire avec Maj, et resélectionne seul au clic sans glisser", () => {
    const { store, controller } = setup();
    controller.down(at(22, 8));
    controller.up(at(22, 8));
    controller.down(at(32, 2, { shift: true }));
    controller.up(at(32, 2, { shift: true }));
    expect(store.getState().selection).toEqual([partA, partB]);
    controller.down(at(22, 8));
    controller.up(at(22, 8));
    expect(store.getState().selection).toEqual([partA]);
    controller.down(at(22, 8, { shift: true }));
    controller.move(at(25, 8, { shift: true }));
    controller.up(at(25, 8, { shift: true }));
    expect(store.getState().selection).toEqual([]);
    expect(store.getState().editor.history.past).toHaveLength(0);
  });

  it("annule le déplacement en cours à l'interruption", () => {
    const { store, controller } = setup();
    controller.down(at(22, 8));
    controller.move(at(25, 8));
    controller.cancel();
    expect(findPart(store.getState().editor.document, "a").placement).toMatchObject({
      position: vec2(20, 0),
    });
    expect(store.getState().editor.history.past).toHaveLength(0);
  });

  it("trace un rectangle qui sélectionne les pièces entièrement dedans", () => {
    const { store, controller } = setup();
    store.setSelection([partA]);
    controller.down(at(50, 50));
    expect(store.getState().selection).toEqual([]);
    controller.move(at(50.1, 50));
    expect(store.getState().preview).toBeUndefined();
    controller.move(at(15, -5));
    expect(store.getState().preview).toEqual({
      kind: EEditorPreviewKind.MARQUEE,
      from: vec2(50, 50),
      to: vec2(15, -5),
    });
    controller.up(at(15, -5));
    expect(store.getState().preview).toBeUndefined();
    expect(store.getState().selection).toHaveLength(2);
  });

  it("sélectionne les ancres avec Ctrl / Cmd et ajoute avec Maj", () => {
    const { store, drag } = setup();
    drag(at(50, 50), at(15, -5, { mod: true }));
    expect(store.getState().selection).toHaveLength(12);
    store.setSelection([{ kind: ESelectionKind.ANCHOR, partId: "a", anchorId: "o0" }]);
    drag(at(50, 50, { shift: true }), at(15, -5, { shift: true }));
    expect(store.getState().selection).toHaveLength(3);
  });

  it("garde la sélection au clic sur le fond sans glisser, et efface l'aperçu à l'interruption", () => {
    const { store, controller } = setup();
    controller.down(at(50, 50, { shift: true }));
    controller.up(at(50, 50, { shift: true }));
    expect(store.getState().selection).toEqual([]);
    controller.down(at(50, 50));
    controller.move(at(40, 40));
    controller.cancel();
    expect(store.getState().preview).toBeUndefined();
  });
});
