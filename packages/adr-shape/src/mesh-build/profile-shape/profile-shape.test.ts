import { describe, expect, it } from "vitest";

import { createPolylinePath } from "../../create";
import { vec2 } from "../../vector";
import { EEdgeFace, EEdgeProfileKind, type ICustomProfile } from "../../volume";
import { profileShape } from "./profile-shape";

const FLAT = { kind: EEdgeProfileKind.FLAT, width: 20, edgeThickness: 0.4 } as const;

describe("profileShape", () => {
  it("répartit l'amincissement d'une pente plate entre les deux faces", () => {
    const shape = profileShape(FLAT, 4, EEdgeFace.BOTH);
    expect(shape.reach).toBe(20);
    expect(shape.creases).toEqual([20]);
    expect(shape.depth(0)).toBeCloseTo(1.8, 12);
    expect(shape.depth(10)).toBeCloseTo(0.9, 12);
    expect(shape.depth(20)).toBe(0);
    expect(shape.depth(30)).toBe(0);
    expect(profileShape(FLAT, 4, EEdgeFace.TOP).depth(0)).toBeCloseTo(3.6, 12);
  });

  it("ajoute le micro-biseau plus raide près du bord", () => {
    const microBevel = { width: 1, angle: Math.PI / 4 };
    const shape = profileShape({ ...FLAT, microBevel }, 4, EEdgeFace.BOTH);
    expect(shape.creases).toEqual([20, 1]);
    expect(shape.depth(0)).toBeCloseTo(1.71 + 1, 12);
    expect(shape.depth(0.5)).toBeCloseTo(1.71 + 0.5, 12);
    expect(shape.depth(5)).toBeCloseTo(1.35, 12);
  });

  it("évalue un chanfrein", () => {
    const shape = profileShape(
      { kind: EEdgeProfileKind.BEVEL, width: 2, height: 1 },
      6,
      EEdgeFace.TOP,
    );
    expect(shape.creases).toEqual([2]);
    expect(shape.depth(0)).toBe(1);
    expect(shape.depth(1)).toBe(0.5);
    expect(shape.depth(2)).toBe(0);
  });

  it("creuse au-delà de la corde pour un creux et passe par les deux extrémités", () => {
    const concave = {
      kind: EEdgeProfileKind.CONCAVE,
      width: 10,
      edgeThickness: 0.4,
      radius: 20,
    } as const;
    const shape = profileShape(concave, 4, EEdgeFace.BOTH);
    expect(shape.creases).toEqual([10]);
    expect(shape.depth(0)).toBeCloseTo(1.8, 9);
    expect(shape.depth(10 - 1e-9)).toBeCloseTo(0, 6);
    expect(shape.depth(10)).toBe(0);
    expect(shape.depth(5)).toBeGreaterThan(0.9);
    const microBevel = { width: 1, angle: 0.5 };
    expect(profileShape({ ...concave, microBevel }, 4, EEdgeFace.BOTH).creases).toEqual([10, 1]);
  });

  it("bombe en deçà de la corde, tangent à la face pour un bombé complet", () => {
    const convex = {
      kind: EEdgeProfileKind.CONVEX,
      width: 10,
      edgeThickness: 0.4,
      bulge: 1,
    } as const;
    const full = profileShape(convex, 4, EEdgeFace.BOTH);
    expect(full.creases).toEqual([]);
    expect(full.depth(0)).toBeCloseTo(1.8, 9);
    expect(full.depth(5)).toBeLessThan(0.9);
    // Tangent à la face : la pente s'annule au bout du profil.
    expect((full.depth(9.99) - full.depth(10 - 1e-9)) / 0.01).toBeLessThan(0.01);
    const half = profileShape({ ...convex, bulge: 0.5 }, 4, EEdgeFace.BOTH);
    expect(half.creases).toEqual([10]);
    expect(half.depth(5)).toBeGreaterThan(full.depth(5));
    expect(half.depth(5)).toBeLessThan(0.9);
  });

  it("dégénère en pente plate sans bombé ou sans profondeur", () => {
    const convex = {
      kind: EEdgeProfileKind.CONVEX,
      width: 10,
      edgeThickness: 0.4,
      bulge: 0,
    } as const;
    expect(profileShape(convex, 4, EEdgeFace.BOTH).depth(5)).toBeCloseTo(0.9, 12);
    expect(
      profileShape({ ...convex, edgeThickness: 4, bulge: 1 }, 4, EEdgeFace.BOTH).depth(0),
    ).toBe(0);
  });

  it("garde une fonction de la distance pour un bombé plus profond que large", () => {
    const steep = { kind: EEdgeProfileKind.CONVEX, width: 2, edgeThickness: 0, bulge: 1 } as const;
    const shape = profileShape(steep, 10, EEdgeFace.TOP);
    expect(shape.depth(0)).toBeCloseTo(10, 9);
    const samples = [0, 0.5, 1, 1.5, 1.99].map((distance) => shape.depth(distance));
    expect(samples).toEqual([...samples].sort((a, b) => b - a));
  });

  it("arrondit en quart de cercle", () => {
    const shape = profileShape({ kind: EEdgeProfileKind.ROUNDED, radius: 3 }, 6, EEdgeFace.BOTH);
    expect(shape.reach).toBe(3);
    expect(shape.creases).toEqual([]);
    expect(shape.depth(0)).toBe(3);
    expect(shape.depth(1.5)).toBeCloseTo(3 - Math.sqrt(1.5 * 4.5), 12);
    expect(shape.depth(3)).toBe(0);
  });

  it("suit une courbe personnalisée mise à l'échelle", () => {
    const custom: ICustomProfile = {
      kind: EEdgeProfileKind.CUSTOM,
      width: 10,
      depth: 2,
      curve: createPolylinePath([vec2(0, 1), vec2(0.5, 0.25), vec2(1, 0)], { closed: false }),
    };
    const shape = profileShape(custom, 4, EEdgeFace.TOP);
    expect(shape.creases).toEqual([10]);
    expect(shape.depth(0)).toBe(2);
    expect(shape.depth(2.5)).toBeCloseTo(1.25, 12);
    expect(shape.depth(5)).toBeCloseTo(0.5, 12);
    expect(shape.depth(10)).toBe(0);
    expect(profileShape(custom, 4, EEdgeFace.TOP).depth(7.5)).toBeCloseTo(0.25, 12);
  });

  it("prolonge le premier point d'une courbe qui ne part pas du bord", () => {
    const custom: ICustomProfile = {
      kind: EEdgeProfileKind.CUSTOM,
      width: 10,
      depth: 1,
      curve: createPolylinePath([vec2(0.2, 1), vec2(0.2, 0.8), vec2(1, 0)], { closed: false }),
    };
    expect(profileShape(custom, 4, EEdgeFace.TOP).depth(1)).toBe(1);
  });
});
