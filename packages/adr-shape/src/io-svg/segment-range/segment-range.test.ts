import { describe, expect, it } from "vitest";

import type { SvgPathSegment } from "../../svg-path-data";
import { IDENTITY_MATRIX, scalingMatrix, translationMatrix } from "../../transform";
import { vec2 } from "../../vector";
import { areSegmentsUsable } from "./segment-range";

const arc = (rx: number, ry: number): SvgPathSegment => ({
  kind: "arc",
  rx,
  ry,
  rotation: 0,
  largeArc: false,
  sweep: true,
  to: vec2(1, 1),
});
const cubic = (c1x: number, c2x: number): SvgPathSegment => ({
  kind: "cubic",
  c1: vec2(c1x, 0),
  c2: vec2(c2x, 0),
  to: vec2(1, 1),
});

describe("areSegmentsUsable", () => {
  it("accepte des segments ordinaires de chaque type", () => {
    const segments: SvgPathSegment[] = [
      { kind: "move", to: vec2(0, 0) },
      { kind: "line", to: vec2(5, 5) },
      cubic(1, 2),
      arc(3, 4),
      { kind: "close" },
    ];
    expect(areSegmentsUsable(segments, IDENTITY_MATRIX)).toBe(true);
  });

  it.each([
    ["une extrémité démesurée", { kind: "line", to: vec2(1e200, 0) }],
    ["un premier point de contrôle démesuré", cubic(1e200, 0)],
    ["un second point de contrôle infini", cubic(0, Infinity)],
    ["un rayon démesuré", arc(1e200, 1)],
    ["un rayon infime", arc(1, 1e-200)],
  ] satisfies [string, SvgPathSegment][])("refuse %s", (_, segment) => {
    expect(areSegmentsUsable([segment], IDENTITY_MATRIX)).toBe(false);
  });

  it("refuse une matrice dont un coefficient déborde", () => {
    for (const matrix of [
      scalingMatrix(1e200, 1),
      scalingMatrix(1, 1e200),
      translationMatrix(Infinity, 0),
    ]) {
      expect(areSegmentsUsable([], matrix)).toBe(false);
    }
  });
});
