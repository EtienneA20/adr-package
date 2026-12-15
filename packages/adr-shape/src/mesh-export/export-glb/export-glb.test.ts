import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import type { IDocumentMesh, IMeshData } from "../../mesh-data";
import { boxMesh } from "../../test-utils";
import { IDENTITY_MATRIX, translationMatrix } from "../../transform";
import { exportGlb } from "./export-glb";

/** Primitive glTF relue. */
interface IPrimitive {
  readonly attributes: { POSITION: number; NORMAL: number; TEXCOORD_0: number };
  readonly indices: number;
  readonly material: number;
}

/** Document glTF relu, réduit à ce que vérifient les tests. */
interface IGltf {
  readonly nodes: {
    name: string;
    mesh?: number;
    matrix?: number[];
    children?: number[];
    rotation?: number[];
    scale?: number[];
  }[];
  readonly meshes?: {
    name: string;
    primitives: IPrimitive[];
  }[];
  readonly materials?: { name: string; pbrMetallicRoughness: { baseColorFactor: number[] } }[];
  readonly accessors?: {
    bufferView: number;
    byteOffset?: number;
    count: number;
    min?: number[];
    max?: number[];
  }[];
  readonly bufferViews?: { byteOffset: number; byteLength: number }[];
  readonly buffers?: { byteLength: number }[];
}

/**
 * Relit un GLB : contrôle l'en-tête et les blocs, renvoie le JSON et les données binaires.
 *
 * @param bytes - Fichier.
 * @returns Le document et son bloc binaire.
 */
function readGlb(bytes: Uint8Array): { json: IGltf; bin: Uint8Array } {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  expect(view.getUint32(0, true)).toBe(0x46546c67);
  expect(view.getUint32(4, true)).toBe(2);
  expect(view.getUint32(8, true)).toBe(bytes.length);
  const jsonLength = view.getUint32(12, true);
  expect(view.getUint32(16, true)).toBe(0x4e4f534a);
  expect(jsonLength % 4).toBe(0);
  const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLength))) as IGltf;
  if (bytes.length === 20 + jsonLength) return { json, bin: new Uint8Array(0) };
  expect(view.getUint32(24 + jsonLength, true)).toBe(0x004e4942);
  const binLength = view.getUint32(20 + jsonLength, true);
  return { json, bin: bytes.slice(28 + jsonLength, 28 + jsonLength + binLength) };
}

/**
 * Valeurs d'un accesseur.
 *
 * @param gltf - Fichier relu.
 * @param index - Accesseur.
 * @param size - Composantes par élément.
 * @param kind - Flottants ou entiers.
 * @returns Les valeurs.
 */
function accessorValues(
  gltf: { json: IGltf; bin: Uint8Array },
  index: number,
  size: number,
  kind: "float" | "uint",
): number[] {
  const accessor = gltf.json.accessors?.[index];
  const bufferView = gltf.json.bufferViews?.[accessor?.bufferView ?? -1];
  if (!accessor || !bufferView) throw new Error("accesseur absent");
  const start = gltf.bin.byteOffset + bufferView.byteOffset + (accessor.byteOffset ?? 0);
  const buffer = gltf.bin.buffer.slice(start, start + 4 * size * accessor.count);
  return Array.from(kind === "float" ? new Float32Array(buffer) : new Uint32Array(buffer));
}

const BOX = boxMesh(2, 3, 4);
const DOCUMENT: IDocumentMesh = {
  parts: [
    { partId: "socle", mesh: BOX, matrix: IDENTITY_MATRIX },
    { partId: "bras", mesh: BOX, matrix: translationMatrix(10, 5) },
  ],
  issues: [],
};

describe("exportGlb", () => {
  it("écrit un nœud par pièce sous un nœud racine en mètres, y vers le haut", () => {
    const { json } = readGlb(exportGlb(DOCUMENT, { name: "scène" }));
    const [root, socle, bras] = json.nodes;
    expect(root).toEqual({
      name: "scène",
      rotation: [-Math.SQRT1_2, 0, 0, Math.SQRT1_2],
      scale: [0.001, 0.001, 0.001],
      children: [1, 2],
    });
    expect(socle).toMatchObject({ name: "socle", mesh: 0 });
    expect(bras?.matrix).toEqual([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 10, 5, 0, 1]);
    expect(json.buffers).toHaveLength(1);
  });

  it("relit à l'identique positions, normales, coordonnées et triangles de chaque zone", () => {
    const gltf = readGlb(exportGlb(DOCUMENT));
    const mesh = gltf.json.meshes?.[1];
    expect(mesh?.name).toBe("bras");
    expect(mesh?.primitives).toHaveLength(BOX.groups.length);
    const [top, side] = mesh?.primitives ?? [];
    if (!top || !side) throw new Error("primitives absentes");
    const { POSITION, NORMAL, TEXCOORD_0 } = top.attributes;
    expect(accessorValues(gltf, POSITION, 3, "float")).toEqual(Array.from(BOX.positions));
    expect(accessorValues(gltf, NORMAL, 3, "float")).toEqual(Array.from(BOX.normals));
    expect(accessorValues(gltf, TEXCOORD_0, 2, "float")).toEqual(Array.from(BOX.uvs));
    expect(accessorValues(gltf, side.indices, 1, "uint")).toEqual(
      Array.from(BOX.indices.subarray(6)),
    );
    expect(gltf.json.accessors?.[POSITION]).toMatchObject({ min: [0, 0, 0], max: [2, 3, 4] });
    expect(gltf.json.materials?.map(({ name }) => name)).toEqual(["top", "side"]);
  });

  it("applique les couleurs demandées, converties en linéaire", () => {
    const factor = (color: string) =>
      readGlb(exportGlb(DOCUMENT, { colors: { top: color } })).json.materials?.[0]
        ?.pbrMetallicRoughness.baseColorFactor;
    expect(factor("#fff")).toEqual([1, 1, 1, 1]);
    expect(factor("#000000")).toEqual([0, 0, 0, 1]);
    expect(factor("#808080")?.[0]).toBeCloseTo(0.2158605, 6);
    expect(factor("#0a0a0a")?.[0]).toBeCloseTo(10 / 255 / 12.92, 9);
  });

  it("refuse une couleur qui n'est pas hexadécimale", () => {
    expect(() => exportGlb(DOCUMENT, { colors: { side: "red" } })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });

  it("écrit un document vide sans bloc binaire ni tableau vide", () => {
    const { json, bin } = readGlb(exportGlb({ parts: [], issues: [] }));
    expect(bin.length).toBe(0);
    expect(json.nodes).toEqual([
      {
        name: "adr-shape",
        rotation: [-Math.SQRT1_2, 0, 0, Math.SQRT1_2],
        scale: [0.001, 0.001, 0.001],
      },
    ]);
    expect(json).not.toHaveProperty("meshes");
    expect(json).not.toHaveProperty("buffers");
  });

  it("garde le nœud d'une pièce sans triangle, sans maillage", () => {
    const empty: IMeshData = {
      positions: new Float32Array(0),
      normals: new Float32Array(0),
      uvs: new Float32Array(0),
      indices: new Uint32Array(0),
      groups: [{ kind: "top", start: 0, count: 0 }],
    };
    const { json } = readGlb(
      exportGlb({ parts: [{ partId: "vide", mesh: empty, matrix: IDENTITY_MATRIX }], issues: [] }),
    );
    expect(json.nodes[1]).toEqual({
      name: "vide",
      matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    });
  });
});
