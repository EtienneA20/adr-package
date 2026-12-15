import { describe, expect, it } from "vitest";

import { pointerAt, twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { EEditorTool } from "../editor-tool";
import { createPointerController } from "../pointer-controller";
import { createShapeEditorStore } from "../shape-editor-store";

const VIEW = { zoom: 1, offset: vec2(0, 0) };

describe("panGesture", () => {
  it("fait suivre le pointeur à la vue, sans toucher au document", () => {
    const store = createShapeEditorStore(twoPartDocument(), {
      viewport: VIEW,
      tool: EEditorTool.PAN,
    });
    const controller = createPointerController(store);
    controller.down(pointerAt(VIEW, vec2(0, 0)));
    controller.move(pointerAt(VIEW, vec2(0, 0), { screen: vec2(10, 20) }));
    controller.move(pointerAt(VIEW, vec2(0, 0), { screen: vec2(15, 20) }));
    controller.up(pointerAt(VIEW, vec2(0, 0), { screen: vec2(15, 20) }));
    expect(store.getState().viewport.offset).toEqual(vec2(15, 20));
    controller.down(pointerAt(VIEW, vec2(0, 0)));
    controller.cancel();
    expect(store.getState().editor.history.past).toHaveLength(0);
  });
});
