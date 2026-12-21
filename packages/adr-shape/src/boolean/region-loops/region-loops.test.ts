import { describe, expect, it } from "vitest";

import { itemAt } from "../../assert";
import { EShapeErrorCode } from "../../errors";
import { square } from "../../test-utils";
import { vec2 } from "../../vector";
import { regionSegments } from "../region-segments";
import { regionLoops } from "./region-loops";

describe("regionLoops", () => {
  const segments = regionSegments([square("a", vec2(0, 0), 10)], []);

  it("rechaîne les segments dans le désordre", () => {
    const shuffled = [2, 0, 3, 1].map((index) => itemAt(segments, index));
    const [loop] = regionLoops(shuffled, () => "n");
    expect(loop?.anchors.map(({ id }) => id)).toEqual(["a2", "a3", "a0", "a1"]);
  });

  it("lève INVALID_PATH si une boucle ne se referme pas", () => {
    expect(() => regionLoops(segments.slice(1), () => "n")).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_PATH }),
    );
  });
});
