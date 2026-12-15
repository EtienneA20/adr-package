import { describe, expect, it, vi } from "vitest";

import { findPart } from "../../document";
import { ESelectionKind, type IHit } from "../../selection";
import { type ITestPointerInput, pointerAt, twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { EEditorTool } from "../editor-tool";
import { createShapeEditorStore } from "../shape-editor-store";
import { createPointerController } from "./pointer-controller";

const VIEW = { zoom: 10, offset: vec2(0, 200) };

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
 * Store et contrôleur de test, avec suivi du survol.
 *
 * @param hitRadius - Rayon d'atteinte (pixels).
 * @returns Le store, le contrôleur et l'espion du survol.
 */
function setup(hitRadius?: number) {
  const store = createShapeEditorStore(twoPartDocument(), {
    viewport: VIEW,
    snapping: { enabled: false },
  });
  const onHover = vi.fn<(hit: IHit | undefined) => void>();
  return { store, onHover, controller: createPointerController(store, { hitRadius, onHover }) };
}

/**
 * Position de la pièce `a`.
 *
 * @param store - Store.
 * @returns Sa position.
 */
function positionOfA(store: ReturnType<typeof setup>["store"]) {
  const { placement } = findPart(store.getState().editor.document, "a");
  return "position" in placement ? placement.position : undefined;
}

describe("createPointerController", () => {
  it("signale l'élément survolé quand il change, selon l'outil", () => {
    const { store, controller, onHover } = setup();
    controller.move(at(20, 10));
    controller.move(at(20.1, 10));
    expect(onHover).toHaveBeenCalledTimes(1);
    expect(onHover.mock.calls[0]?.[0]?.item).toEqual({
      kind: ESelectionKind.ANCHOR,
      partId: "a",
      anchorId: "o3",
    });
    controller.move(at(50, 50));
    expect(onHover).toHaveBeenLastCalledWith(undefined);
    store.setTool(EEditorTool.PAN);
    controller.move(at(20, 10));
    expect(onHover).toHaveBeenCalledTimes(2);
  });

  it("efface le survol à l'appui", () => {
    const { controller, onHover } = setup();
    controller.move(at(22, 8));
    controller.down(at(22, 8));
    expect(onHover).toHaveBeenLastCalledWith(undefined);
  });

  it("convertit le rayon d'atteinte en mm au zoom courant", () => {
    const { controller, onHover } = setup(30);
    controller.move(at(22.5, 10));
    expect(onHover.mock.calls[0]?.[0]?.item.kind).toBe(ESelectionKind.ANCHOR);
  });

  it("ignore le bouton droit et un relâchement inconnu", () => {
    const { store, controller } = setup();
    controller.down(at(22, 8, { button: 2 }));
    controller.up(at(22, 8, { button: 2 }));
    expect(store.getState().selection).toEqual([]);
  });

  it("fait défiler au bouton du milieu avec tout outil", () => {
    const { store, controller } = setup();
    controller.down(at(22, 8, { button: 1 }));
    controller.move(at(22, 8, { button: 1, screen: vec2(230, 140) }));
    controller.up(at(22, 8, { button: 1 }));
    expect(store.getState().viewport.offset).toEqual(vec2(10, 220));
    expect(store.getState().selection).toEqual([]);
  });

  it("annule le geste en cours au second pointeur, puis pince", () => {
    const { store, controller } = setup();
    controller.down(at(22, 8));
    controller.move(at(25, 8));
    expect(positionOfA(store)).toEqual(vec2(23, 0));
    const second = at(42, 8, { pointerId: 2 });
    controller.down(second);
    expect(positionOfA(store)).toEqual(vec2(20, 0));
    // Le premier pointeur est en (250, 120) depuis le glisser, le second en (420, 120) : écart
    // 170 px, doublé à 340 px.
    controller.down(at(60, 8, { pointerId: 3 }));
    controller.move(at(62, 8, { pointerId: 2, screen: vec2(590, 120) }));
    expect(store.getState().viewport.zoom).toBeCloseTo(20, 9);
    controller.up(at(22, 8));
    controller.move(at(42, 8, { pointerId: 2, screen: vec2(820, 120) }));
    expect(store.getState().viewport.zoom).toBeCloseTo(20, 9);
    controller.up(second);
    controller.up(at(60, 8, { pointerId: 3 }));
    controller.down(at(50, 50));
    expect(store.getState().selection).toEqual([]);
  });

  it("annule tout à l'interruption", () => {
    const { store, controller } = setup();
    controller.down(at(22, 8));
    controller.move(at(25, 8));
    controller.cancel();
    expect(positionOfA(store)).toEqual(vec2(20, 0));
    controller.up(at(25, 8));
    controller.cancel();
    expect(store.getState().editor.history.past).toHaveLength(0);
  });

  it("donne à chaque geste sa propre entrée d'historique", () => {
    const { store, controller } = setup();
    for (const x of [25, 28]) {
      controller.down(at(x - 3, 8));
      controller.move(at(x, 8));
      controller.up(at(x, 8));
    }
    expect(store.getState().editor.history.past).toHaveLength(2);
  });
});
