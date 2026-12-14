import { describe, expect, it } from "vitest";

import { vec2 } from "../../vector";
import { isBezierLinear } from "./is-bezier-linear";

const A = vec2(0, 0);
const B = vec2(10, 0);

describe("isBezierLinear", () => {
  it("reconnaît un segment à poignées nulles", () => {
    expect(isBezierLinear({ p0: A, p1: A, p2: B, p3: B })).toBe(true);
  });

  it("reconnaît des poignées alignées entre les extrémités", () => {
    expect(isBezierLinear({ p0: A, p1: vec2(7, 0), p2: vec2(2, 0), p3: B })).toBe(true);
  });

  it("refuse une poignée hors de la corde", () => {
    expect(isBezierLinear({ p0: A, p1: vec2(5, 1), p2: B, p3: B })).toBe(false);
  });

  it("refuse une poignée alignée mais au-delà d'une extrémité", () => {
    expect(isBezierLinear({ p0: A, p1: vec2(12, 0), p2: B, p3: B })).toBe(false);
    expect(isBezierLinear({ p0: A, p1: vec2(-2, 0), p2: B, p3: B })).toBe(false);
  });

  it("respecte la tolérance fournie", () => {
    expect(isBezierLinear({ p0: A, p1: vec2(5, 0.001), p2: B, p3: B }, 0.01)).toBe(true);
  });

  it("traite un segment réduit à un point", () => {
    expect(isBezierLinear({ p0: A, p1: A, p2: A, p3: A })).toBe(true);
    expect(isBezierLinear({ p0: A, p1: vec2(0, 5), p2: A, p3: A })).toBe(false);
    expect(isBezierLinear({ p0: A, p1: A, p2: vec2(0, 5), p3: A })).toBe(false);
  });
});
