import { describe, expect, it } from "vitest";

import { createContour, createRectanglePath } from "../../create";
import { createPart } from "../../document";
import { EShapeErrorCode } from "../../errors";
import { ESurfaceZone } from "../../material";
import { analyzeMesh, type IMeshData } from "../../mesh-data";
import { EValidationIssueCode } from "../../validate";
import { vec2 } from "../../vector";
import { ESectionInterpolation, createLoft } from "../../volume";
import { resolveMeshOptions } from "../resolved-options";
import { loftMesh } from "./loft-mesh";

const PART = createPart(createContour(createRectanglePath(vec2(0, -10), 100, 20)));
const OPTIONS = resolveMeshOptions({ sectionSamples: 36, loftStations: 10 }, 100);
const AXIS = { from: vec2(5, 0), to: vec2(95, 0) };

/**
 * Section rectangulaire de 10 mm de large posée sur z = 0.
 *
 * @param height - Hauteur (mm).
 * @returns Le tracé.
 */
function box(height: number) {
  return createRectanglePath(vec2(-5, 0), 10, height);
}

/**
 * Maille un loft de sections rectangulaires réparties régulièrement sur l'axe.
 *
 * @param heights - Hauteurs des sections.
 * @param interpolation - Interpolation.
 * @param offset - Décalage selon z.
 * @returns Le maillage.
 */
function loft(
  heights: readonly number[],
  interpolation: ESectionInterpolation = ESectionInterpolation.LINEAR,
  offset = 0,
): IMeshData {
  const sections = heights.map((height, index) => ({
    position: index / (heights.length - 1),
    path: box(height),
  }));
  return loftMesh(PART, createLoft(AXIS, sections, interpolation, offset), OPTIONS);
}

/**
 * Abscisse et composante x de la normale de chaque coin des extrémités.
 *
 * @param mesh - Maillage d'un loft.
 * @returns Les coins.
 */
function capCorners(mesh: IMeshData): { x: number; nx: number }[] {
  const { start, count } = mesh.groups[1] ?? { start: 0, count: 0 };
  return Array.from(mesh.indices.subarray(start, start + count), (vertex) => ({
    x: mesh.positions[3 * vertex] ?? Number.NaN,
    nx: mesh.normals[3 * vertex] ?? Number.NaN,
  }));
}

describe("loftMesh", () => {
  it("maille un loft étanche ajusté à la largeur du contour", () => {
    const mesh = loft([8, 8], ESectionInterpolation.LINEAR, 2);
    const report = analyzeMesh(mesh, 1e-6);
    expect(report.watertight).toBe(true);
    expect(report.volume).toBeCloseTo(20 * 8 * 90, 6);
    expect(report.bounds.min).toEqual(expect.objectContaining({ x: 5, z: 2 }));
    expect(report.bounds.min.y).toBeCloseTo(-10, 9);
    expect(report.bounds.max.x).toBeCloseTo(95, 9);
    expect(report.bounds.max.y).toBeCloseTo(10, 9);
    expect(report.bounds.max.z).toBeCloseTo(10, 9);
    expect(mesh.groups.map(({ kind }) => kind)).toEqual([ESurfaceZone.SIDE, ESurfaceZone.CAP]);
  });

  it("oriente les normales vers l'extérieur aux extrémités", () => {
    const corners = capCorners(loft([8, 8]));
    for (const { x, nx } of corners) expect(Math.sign(nx)).toBe(x < 50 ? -1 : 1);
    expect([...new Set(corners.map(({ x }) => x))].sort((a, b) => a - b)).toEqual([5, 95]);
  });

  it("lisse les hauteurs entre sections avec l'interpolation SMOOTH", () => {
    const linear = analyzeMesh(loft([10, 20, 10], ESectionInterpolation.LINEAR), 1e-6);
    const smooth = analyzeMesh(loft([10, 20, 10], ESectionInterpolation.SMOOTH), 1e-6);
    expect(smooth.watertight).toBe(true);
    expect(smooth.bounds.max.z).toBeGreaterThan(linear.bounds.max.z);
    expect(smooth.bounds.max.z).toBeLessThan(20);
    expect(smooth.volume).toBeGreaterThan(linear.volume);
  });

  it("refuse un loft qui sort du contour", () => {
    const outside = createLoft({ from: vec2(-10, 0), to: vec2(95, 0) }, [
      { position: 0, path: box(8) },
      { position: 1, path: box(8) },
    ]);
    expect(() => loftMesh(PART, outside, OPTIONS)).toThrow(
      expect.objectContaining({
        code: EShapeErrorCode.INVALID_VOLUME,
        details: {
          issues: [expect.objectContaining({ code: EValidationIssueCode.LOFT_OUTSIDE_CONTOUR })],
        },
      }),
    );
  });

  it("refuse une section plate", () => {
    const flat = box(8);
    const squashed = {
      ...flat,
      anchors: flat.anchors.map((anchor) => ({ ...anchor, position: vec2(anchor.position.x, 0) })),
    };
    const volume = createLoft(AXIS, [
      { position: 0, path: box(8) },
      { position: 1, path: squashed },
    ]);
    expect(() => loftMesh(PART, volume, OPTIONS)).toThrow(
      expect.objectContaining({
        code: EShapeErrorCode.INVALID_VOLUME,
        message: expect.stringContaining("section 2") as unknown,
        details: {
          issues: [expect.objectContaining({ code: EValidationIssueCode.INVALID_VOLUME })],
        },
      }),
    );
  });
});
