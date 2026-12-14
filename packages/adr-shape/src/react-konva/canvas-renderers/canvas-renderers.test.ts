import type { ReactNode } from "react";
import { describe, expectTypeOf, it } from "vitest";

import type { IDimensionGeometry } from "../../dimension";
import type { ICanvasRenderers, IDimensionRenderProps, IPartRenderProps } from "./canvas-renderers";

describe("ICanvasRenderers", () => {
  it("a des rendus facultatifs qui renvoient des nœuds React", () => {
    expectTypeOf<ICanvasRenderers["part"]>().toEqualTypeOf<
      ((props: IPartRenderProps) => ReactNode) | undefined
    >();
    expectTypeOf<IDimensionRenderProps["geometry"]>().toEqualTypeOf<IDimensionGeometry>();
  });
});
