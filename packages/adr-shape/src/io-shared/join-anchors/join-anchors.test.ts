import { describe, expect, it } from "vitest";

import { EAnchorKind, type IAnchor } from "../../path";
import { vec2 } from "../../vector";
import { appendAnchors, joinAnchors } from "./join-anchors";

const anchor = (id: string, x: number, extra: Partial<IAnchor> = {}): IAnchor => ({
  id,
  position: vec2(x, 0),
  handleIn: vec2(0, 0),
  handleOut: vec2(0, 0),
  kind: EAnchorKind.CORNER,
  ...extra,
});

const arc = { center: vec2(0, 0), radius: 1, startAngle: 0, sweepAngle: 1 };

describe("joinAnchors", () => {
  it("garde la position et l'entrée de la fin, la sortie et l'arc du départ", () => {
    const end = anchor("a", 5, { handleIn: vec2(-1, 0), arc, kind: EAnchorKind.SMOOTH });
    const start = anchor("b", 5.001, { handleOut: vec2(0, 2) });
    expect(joinAnchors(end, start)).toEqual({
      id: "a",
      position: vec2(5, 0),
      handleIn: vec2(-1, 0),
      handleOut: vec2(0, 2),
      kind: EAnchorKind.SMOOTH,
    });
    expect(joinAnchors(end, { ...start, arc }).arc).toBe(arc);
  });
});

describe("appendAnchors", () => {
  it("soude en place la première ancre du morceau à la dernière de la suite", () => {
    const anchors = [anchor("a", 0), anchor("b", 1)];
    const piece = [anchor("c", 1, { handleOut: vec2(1, 0) }), anchor("d", 2)];
    appendAnchors(anchors, piece);
    expect(anchors.map(({ id }) => id)).toEqual(["a", "b", "d"]);
    expect(anchors[1]?.handleOut).toEqual(vec2(1, 0));
    expect(piece.map(({ id }) => id)).toEqual(["c", "d"]);
  });
});
