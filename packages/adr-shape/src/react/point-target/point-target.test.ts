import { describe, expect, it } from "vitest";

import { twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { pointTargetAt } from "./point-target";

const document = twoPartDocument();

describe("pointTargetAt", () => {
  it("renvoie l'ancre la plus proche dans la tolérance", () => {
    expect(pointTargetAt(document, vec2(20.2, 10.1), 0.5)).toEqual({
      ref: { partId: "a", location: { anchorId: "o3", t: 0 } },
      position: vec2(20, 10),
    });
  });

  it("renvoie un point nommé", () => {
    // « milieu » est au milieu du segment o1 → o2 : (30, 5) dans le document.
    expect(pointTargetAt(document, vec2(29.8, 5), 0.5)).toEqual({
      ref: { partId: "a", namedPoint: "milieu" },
      position: vec2(30, 5),
    });
  });

  it("ne renvoie rien hors tolérance", () => {
    expect(pointTargetAt(document, vec2(25, 8), 0.5)).toBeUndefined();
  });
});
