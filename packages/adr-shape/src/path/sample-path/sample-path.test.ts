import { describe, expect, it } from "vitest";

import { createPolylinePath } from "../../create";
import { sequentialIds } from "../../test-utils";
import { vec2 } from "../../vector";
import { samplePath } from "./sample-path";

describe("samplePath", () => {
  it("échantillonne le tracé à une position", () => {
    const path = createPolylinePath([vec2(0, 0), vec2(10, 0), vec2(10, 10)], {
      createId: sequentialIds(),
    });
    const sample = samplePath(path, { anchorId: "a1", t: 0.5 });
    expect(sample.point).toEqual(vec2(10, 5));
    expect(sample.tangent).toEqual(vec2(0, 1));
  });
});
