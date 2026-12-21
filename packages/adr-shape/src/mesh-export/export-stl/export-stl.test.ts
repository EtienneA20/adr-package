import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import type { IMeshData } from "../../mesh-data";
import { boxMesh } from "../../test-utils";
import { translationMatrix } from "../../transform";
import { EStlFormat } from "../stl-format";
import { exportStl } from "./export-stl";

/**
 * Relit un STL binaire.
 *
 * @param bytes - Fichier.
 * @returns L'en-tête et, par triangle, la normale puis les neuf coordonnées.
 */
function readBinary(bytes: Uint8Array): { header: string; facets: number[][] } {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const header = new TextDecoder().decode(bytes.subarray(0, 80)).replace(/\0+$/, "");
  const count = view.getUint32(80, true);
  const facets = Array.from({ length: count }, (_, triangle) =>
    Array.from({ length: 12 }, (_, index) => view.getFloat32(84 + 50 * triangle + 4 * index, true)),
  );
  return { header, facets };
}

/**
 * Coordonnées des sommets de chaque triangle d'un maillage.
 *
 * @param mesh - Maillage.
 * @returns Neuf valeurs par triangle.
 */
function triangles(mesh: IMeshData): number[][] {
  return Array.from({ length: mesh.indices.length / 3 }, (_, triangle) =>
    [0, 1, 2].flatMap((k) => {
      const vertex = mesh.indices[3 * triangle + k] ?? 0;
      return Array.from(mesh.positions.subarray(3 * vertex, 3 * vertex + 3));
    }),
  );
}

describe("exportStl", () => {
  it("écrit un STL binaire relu à l'identique, normales unitaires", () => {
    const mesh = boxMesh(2, 3, 4);
    const bytes = exportStl(mesh, { name: "pavé" }) as Uint8Array;
    expect(bytes.length).toBe(84 + 12 * 50);
    const { header, facets } = readBinary(bytes);
    expect(header).toBe("adr-shape pavé");
    expect(facets.map((facet) => facet.slice(3))).toEqual(triangles(mesh));
    for (const facet of facets) expect(Math.hypot(...facet.slice(0, 3))).toBeCloseTo(1, 6);
    expect(facets[0]?.slice(0, 3)).toEqual([0, 0, 1]);
  });

  it("relit à l'identique des pavés quelconques", async () => {
    await fc.assert(
      fc.property(
        fc.tuple(
          fc.double({ min: 0.01, max: 1000, noNaN: true }),
          fc.double({ min: 0.01, max: 1000, noNaN: true }),
          fc.double({ min: 0.01, max: 1000, noNaN: true }),
        ),
        ([sx, sy, sz]) => {
          const mesh = boxMesh(sx, sy, sz);
          const { facets } = readBinary(exportStl(mesh) as Uint8Array);
          expect(facets.map((facet) => facet.slice(3))).toEqual(triangles(mesh));
        },
      ),
    );
  });

  it("écrit un STL ASCII", () => {
    const text = exportStl(boxMesh(1, 1, 0.5), { format: EStlFormat.ASCII, name: "ma plaque" });
    expect(typeof text).toBe("string");
    const lines = (text as string).split("\n");
    expect(lines[0]).toBe("solid ma_plaque");
    expect(lines.at(-2)).toBe("endsolid ma_plaque");
    expect(lines.filter((line) => line.includes("facet normal"))).toHaveLength(12);
    expect(lines[1]).toBe("  facet normal 0 0 1");
    expect(lines[3]).toBe("      vertex 0 0 0.5");
  });

  it("fusionne un maillage de document, placements appliqués", () => {
    const mesh = boxMesh();
    const text = exportStl(
      { parts: [{ partId: "a", mesh, matrix: translationMatrix(10, 0) }], issues: [] },
      { format: EStlFormat.ASCII },
    ) as string;
    expect(text.startsWith("solid mesh\n")).toBe(true);
    expect(text).toContain("vertex 10 0 1");
  });

  it("donne une normale nulle à un triangle dégénéré", () => {
    const flat: IMeshData = {
      positions: new Float32Array([0, 0, 0, 1, 0, 0, 2, 0, 0]),
      normals: new Float32Array(9),
      uvs: new Float32Array(6),
      indices: new Uint32Array([0, 1, 2]),
      groups: [{ kind: "side", start: 0, count: 3 }],
    };
    const { facets } = readBinary(exportStl(flat) as Uint8Array);
    expect(facets[0]?.slice(0, 3)).toEqual([0, 0, 0]);
  });
});
