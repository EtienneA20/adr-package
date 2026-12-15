import { describe, expect, it } from "vitest";

import { twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { createShapeEditorStore } from "../shape-editor-store";
import { pinchGesture } from "./pinch-gesture";

/**
 * Store au zoom 1, origine à l'écran en (0, 0).
 *
 * @returns Le store.
 */
function setup() {
  return createShapeEditorStore(twoPartDocument(), { viewport: { zoom: 1, offset: vec2(0, 0) } });
}

describe("pinchGesture", () => {
  it("zoome autour du milieu de départ et fait défiler avec le milieu", () => {
    const store = setup();
    const pinch = pinchGesture(
      store,
      new Map([
        [1, vec2(100, 100)],
        [2, vec2(200, 100)],
      ]),
    );
    pinch.move(
      new Map([
        [1, vec2(100, 100)],
        [2, vec2(300, 100)],
      ]),
    );
    // Zoom ×2 autour de (150, 100), puis le milieu passe de 150 à 200 : +50.
    expect(store.getState().viewport).toEqual({ zoom: 2, offset: vec2(-100, -100) });
    pinch.move(
      new Map([
        [1, vec2(100, 100)],
        [2, vec2(200, 100)],
      ]),
    );
    expect(store.getState().viewport).toEqual({ zoom: 1, offset: vec2(0, 0) });
  });

  it("ignore un pointeur manquant ou des pointeurs confondus", () => {
    const store = setup();
    const pinch = pinchGesture(
      store,
      new Map([
        [1, vec2(0, 0)],
        [2, vec2(10, 0)],
      ]),
    );
    pinch.move(new Map([[2, vec2(50, 0)]]));
    pinch.move(
      new Map([
        [1, vec2(5, 0)],
        [2, vec2(5, 0)],
      ]),
    );
    expect(store.getState().viewport.zoom).toBe(1);
    const confused = pinchGesture(
      store,
      new Map([
        [1, vec2(5, 5)],
        [2, vec2(5, 5)],
      ]),
    );
    confused.move(
      new Map([
        [1, vec2(0, 0)],
        [2, vec2(10, 0)],
      ]),
    );
    expect(store.getState().viewport.zoom).toBe(1);
  });
});
