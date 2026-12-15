import type { IMeshData } from "../../mesh-data";

/** Faces d'un pavé : normale et quatre coins (0 ou 1 par axe), dans le sens trigonométrique vus de l'extérieur. */
const FACES: readonly (readonly [readonly number[], readonly (readonly number[])[]])[] = [
  [
    [0, 0, 1],
    [
      [0, 0, 1],
      [1, 0, 1],
      [1, 1, 1],
      [0, 1, 1],
    ],
  ],
  [
    [0, 0, -1],
    [
      [0, 0, 0],
      [0, 1, 0],
      [1, 1, 0],
      [1, 0, 0],
    ],
  ],
  [
    [1, 0, 0],
    [
      [1, 0, 0],
      [1, 1, 0],
      [1, 1, 1],
      [1, 0, 1],
    ],
  ],
  [
    [-1, 0, 0],
    [
      [0, 0, 0],
      [0, 0, 1],
      [0, 1, 1],
      [0, 1, 0],
    ],
  ],
  [
    [0, 1, 0],
    [
      [0, 1, 0],
      [0, 1, 1],
      [1, 1, 1],
      [1, 1, 0],
    ],
  ],
  [
    [0, -1, 0],
    [
      [0, 0, 0],
      [1, 0, 0],
      [1, 0, 1],
      [0, 0, 1],
    ],
  ],
];

/**
 * Maillage d'un pavé `[0, sx] × [0, sy] × [0, sz]`, étanche et orienté vers l'extérieur :
 * quatre sommets par face, une zone `TOP` (face z = sz) puis une zone `SIDE` (le reste).
 *
 * @param sx - Taille en x (mm).
 * @param sy - Taille en y (mm).
 * @param sz - Taille en z (mm).
 * @returns Le maillage.
 * @internal
 */
export function boxMesh(sx = 1, sy = 1, sz = 1): IMeshData {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  FACES.forEach(([normal, corners], face) => {
    for (const [x = 0, y = 0, z = 0] of corners) {
      positions.push(x * sx, y * sy, z * sz);
      normals.push(...normal);
      uvs.push(x * sx, y * sy);
    }
    const base = face * 4;
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  });
  return {
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    uvs: new Float32Array(uvs),
    indices: new Uint32Array(indices),
    groups: [
      { kind: "top", start: 0, count: 6 },
      { kind: "side", start: 6, count: 30 },
    ],
  };
}
