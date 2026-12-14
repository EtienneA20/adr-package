import { describe, expect, it } from "vitest";

import { EAnchorKind } from "../../path";
import { vec2 } from "../../vector";
import { classifyAnchor } from "./anchor-classification";

const kindOf = (handleIn: { x: number; y: number }, handleOut: { x: number; y: number }) =>
  classifyAnchor({
    id: "a",
    position: vec2(0, 0),
    handleIn: vec2(handleIn.x, handleIn.y),
    handleOut: vec2(handleOut.x, handleOut.y),
    kind: EAnchorKind.CORNER,
  }).kind;

describe("classifyAnchor", () => {
  it("déduit le type des poignées", () => {
    expect(kindOf(vec2(0, 0), vec2(0, 0))).toBe(EAnchorKind.SHARP);
    expect(kindOf(vec2(0, 0), vec2(1, 0))).toBe(EAnchorKind.CORNER);
    expect(kindOf(vec2(-1, 0), vec2(0, 1))).toBe(EAnchorKind.CORNER);
    expect(kindOf(vec2(1, 0), vec2(1, 0))).toBe(EAnchorKind.CORNER);
    expect(kindOf(vec2(-2, 0), vec2(2, 0))).toBe(EAnchorKind.SYMMETRIC);
    expect(kindOf(vec2(-1, 0), vec2(3, 0))).toBe(EAnchorKind.SMOOTH);
  });

  it("tolère l'arrondi des coordonnées d'un fichier", () => {
    expect(kindOf(vec2(-10, 0.001), vec2(10.001, 0))).toBe(EAnchorKind.SYMMETRIC);
    expect(kindOf(vec2(-10, 0.1), vec2(10, 0))).toBe(EAnchorKind.CORNER);
  });
});
