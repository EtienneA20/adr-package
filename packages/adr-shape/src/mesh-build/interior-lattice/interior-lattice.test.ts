import { describe, expect, it } from "vitest";

import { triangulateLoops } from "../../mesh-triangulate";
import { vec2, type IVec2 } from "../../vector";
import { seedInteriorLattice } from "./interior-lattice";

/**
 * Sème un réseau dans des boucles et rend les sommets ajoutés.
 *
 * @param loops - Boucles (extérieur, puis trous en sens horaire).
 * @param spacing - Pas.
 * @returns Les sommets ajoutés.
 */
function seed(loops: readonly (readonly IVec2[])[], spacing: number): IVec2[] {
  const { mesh } = triangulateLoops(loops);
  const before = mesh.xs.length;
  seedInteriorLattice(mesh, loops, spacing);
  return mesh.xs.slice(before).map((x, index) => vec2(x, mesh.ys[before + index] ?? Number.NaN));
}

describe("seedInteriorLattice", () => {
  it("remplit l'intérieur d'un réseau à distance du pourtour", () => {
    const added = seed([[vec2(0, 0), vec2(50, 0), vec2(50, 50), vec2(0, 50)]], 10);
    expect(added.length).toBeGreaterThan(15);
    for (const { x, y } of added) {
      expect(Math.min(x, y, 50 - x, 50 - y)).toBeGreaterThanOrEqual(5);
    }
  });

  it("laisse vides les trous", () => {
    const hole = [vec2(15, 15), vec2(15, 35), vec2(35, 35), vec2(35, 15)];
    const added = seed([[vec2(0, 0), vec2(50, 0), vec2(50, 50), vec2(0, 50)], hole], 5);
    expect(added.some(({ x, y }) => x > 15 && x < 35 && y > 15 && y < 35)).toBe(false);
  });

  it("omet un point que la marche ne peut atteindre", () => {
    // Un U : d'un bras à l'autre, la marche traverse le creux, hors du contour.
    const u = [
      vec2(0, 0),
      vec2(50, 0),
      vec2(50, 50),
      vec2(40, 50),
      vec2(40, 10),
      vec2(10, 10),
      vec2(10, 50),
      vec2(0, 50),
    ];
    const added = seed([u], 4);
    expect(added.some(({ x }) => x < 10)).toBe(true);
    expect(added.some(({ x, y }) => x > 10 && x < 40 && y > 10)).toBe(false);
  });
});
