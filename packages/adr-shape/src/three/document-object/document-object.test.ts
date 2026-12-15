import { Mesh, MeshBasicMaterial, type Group, type Material } from "three";
import { describe, expect, it, vi } from "vitest";

import type { IDocumentMesh } from "../../mesh-data";
import { boxMesh } from "../../test-utils";
import { IDENTITY_MATRIX, translationMatrix } from "../../transform";
import { createDocumentObject } from "./document-object";

const DOCUMENT: IDocumentMesh = {
  parts: [
    { partId: "a", mesh: boxMesh(), matrix: IDENTITY_MATRIX },
    { partId: "b", mesh: boxMesh(), matrix: translationMatrix(10, 0) },
  ],
  issues: [],
};

/**
 * Pièces d'un objet de document.
 *
 * @param root - Groupe racine.
 * @returns Ses `Mesh`.
 */
function meshes(root: Group): Mesh[] {
  return root.children.filter((child): child is Mesh => child instanceof Mesh);
}

describe("createDocumentObject", () => {
  it("crée un Mesh placé par pièce, z du document vers le haut de three.js", () => {
    const root = createDocumentObject(DOCUMENT);
    expect(root.rotation.x).toBeCloseTo(-Math.PI / 2, 12);
    const [a, b] = meshes(root);
    expect(a?.name).toBe("a");
    expect(b?.userData).toEqual({ partId: "b" });
    expect(b?.matrixAutoUpdate).toBe(false);
    expect(b?.matrix.elements[12]).toBe(10);
    const materials = a?.material as Material[];
    expect(materials.map(({ name }) => name)).toEqual(["top", "side"]);
    expect((b?.material as Material[])[0]).toBe(materials[0]);
  });

  it("demande le matériau de chaque zone de chaque pièce", () => {
    const material = new MeshBasicMaterial();
    const materialFor = vi.fn(() => material);
    const root = createDocumentObject(DOCUMENT, { materialFor });
    expect(materialFor).toHaveBeenCalledTimes(4);
    expect(materialFor).toHaveBeenCalledWith(DOCUMENT.parts[1]?.mesh.groups[0], "b");
    expect(meshes(root)[0]?.material).toEqual([material, material]);
  });
});
