import { describe, expect, it } from "vitest";

import { findPart } from "../../document";
import { EHandleSide } from "../../edit";
import { EShapeErrorCode } from "../../errors";
import { ESelectionKind } from "../../selection";
import { dimensionDocument, pointerAt } from "../../test-utils";
import { vec2 } from "../../vector";
import { createPointerController } from "../pointer-controller";
import { createShapeEditorStore } from "../shape-editor-store";
import { anchorFrame } from "./handle-gesture";

const VIEW = { zoom: 10, offset: vec2(0, 200) };

/**
 * Store au cercle « c » (centre (100, 0), rayon 5) dont l'ancre c0 est sélectionnée.
 *
 * @returns Le store et son contrôleur.
 */
function setup() {
  const store = createShapeEditorStore(dimensionDocument(), {
    viewport: VIEW,
    snapping: { enabled: false },
  });
  store.setSelection([{ kind: ESelectionKind.ANCHOR, partId: "c", anchorId: "c0" }]);
  return { store, controller: createPointerController(store) };
}

/**
 * Ancre c0 du cercle.
 *
 * @param store - Store.
 * @returns L'ancre.
 */
function c0(store: ReturnType<typeof setup>["store"]) {
  return findPart(store.getState().editor.document, "c").contour.outer.anchors[0];
}

describe("anchorFrame", () => {
  it("renvoie l'ancre, sa position dans le document et l'inverse du placement", () => {
    const frame = anchorFrame(dimensionDocument(), { partId: "c", anchorId: "c0" });
    expect(frame.anchor.id).toBe("c0");
    expect(frame.origin).toEqual(vec2(105, 0));
    expect(frame.inverse).toMatchObject({ a: 1, e: -100 });
  });

  it("lève ANCHOR_NOT_FOUND pour une ancre absente", () => {
    expect(() => anchorFrame(dimensionDocument(), { partId: "c", anchorId: "z" })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.ANCHOR_NOT_FOUND }),
    );
  });
});

describe("handleGesture", () => {
  it("tire une poignée d'une ancre sélectionnée, en respectant son type", () => {
    const { store, controller } = setup();
    const tip = c0(store)?.handleOut.y ?? 0;
    controller.down(pointerAt(VIEW, vec2(105, tip)));
    controller.move(pointerAt(VIEW, vec2(105, 4)));
    controller.move(pointerAt(VIEW, vec2(106, 4)));
    controller.up(pointerAt(VIEW, vec2(106, 4)));
    expect(c0(store)?.handleOut).toEqual(vec2(1, 4));
    expect(c0(store)?.handleIn).toEqual(vec2(-1, -4));
    expect(store.getState().editor.history.past).toHaveLength(1);
    expect(store.getState().selection).toEqual([
      { kind: ESelectionKind.ANCHOR, partId: "c", anchorId: "c0" },
    ]);
  });

  it("annule le glisser interrompu, et ne change rien sans glisser", () => {
    const { store, controller } = setup();
    const before = c0(store);
    const tip = pointerAt(VIEW, vec2(105, -(before?.handleOut.y ?? 0)));
    controller.down(tip);
    controller.up(tip);
    controller.down(tip);
    controller.move(pointerAt(VIEW, vec2(105, -4)));
    expect(c0(store)?.handleIn).toEqual(vec2(0, -4));
    controller.cancel();
    expect(c0(store)).toEqual(before);
    expect(EHandleSide.IN).toBe("in");
  });
});
