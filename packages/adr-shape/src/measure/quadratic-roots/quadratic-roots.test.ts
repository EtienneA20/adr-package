import { describe, expect, it } from "vitest";

import { quadraticRoots } from "./quadratic-roots";

describe("quadraticRoots", () => {
  it("trouve les deux racines d'un trinôme", () => {
    expect(quadraticRoots(1, -3, 2).sort((a, b) => a - b)).toEqual([1, 2]);
    expect(quadraticRoots(1, 3, 2).sort((a, b) => a - b)).toEqual([-2, -1]);
  });

  it("ne renvoie rien quand le discriminant est négatif", () => {
    expect(quadraticRoots(1, 0, 1)).toEqual([]);
  });

  it("donne une fois la racine double nulle", () => {
    expect(quadraticRoots(2, 0, 0)).toEqual([0]);
  });

  it("résout l'équation affine quand le coefficient dominant est négligeable", () => {
    expect(quadraticRoots(0, 2, -1)).toEqual([0.5]);
    expect(quadraticRoots(1e-12, 0, 1)).toEqual([]);
  });

  it("reste précise quand les racines ont des ordres de grandeur très différents", () => {
    const [large, small] = quadraticRoots(1, -1e8, 1);
    expect(large).toBeCloseTo(1e8, 0);
    expect(small).toBeCloseTo(1e-8, 20);
  });
});
