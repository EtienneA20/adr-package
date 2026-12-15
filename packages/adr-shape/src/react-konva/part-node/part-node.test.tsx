import { render } from "@testing-library/react";
import { Layer, Stage } from "react-konva";
import { describe, expect, it, vi } from "vitest";

import { findPart } from "../../document";
import { twoPartDocument } from "../../test-utils";
import { translationMatrix } from "../../transform";
import { DEFAULT_CANVAS_THEME } from "../canvas-theme";
import { type IPartNodeProps, PartNode } from "./part-node";

describe("PartNode", () => {
  it("ne redessine que si la pièce, son état ou son placement changent", () => {
    const renderPart = vi.fn(() => null);
    const part = findPart(twoPartDocument(), "a");
    const props: IPartNodeProps = {
      part,
      matrix: translationMatrix(1, 0),
      selected: false,
      hovered: false,
      theme: DEFAULT_CANVAS_THEME,
      render: renderPart,
    };
    const view = (changes: Partial<IPartNodeProps> = {}) => (
      <Stage width={10} height={10}>
        <Layer>
          <PartNode {...props} {...changes} />
        </Layer>
      </Stage>
    );
    const { rerender } = render(view());
    rerender(view({ matrix: translationMatrix(1, 0) }));
    expect(renderPart).toHaveBeenCalledTimes(1);
    rerender(view({ matrix: translationMatrix(2, 0) }));
    rerender(view({ matrix: translationMatrix(2, 0), selected: true }));
    expect(renderPart).toHaveBeenCalledTimes(3);
    expect(renderPart).toHaveBeenLastCalledWith(
      expect.not.objectContaining({ render: renderPart }),
    );
  });
});
