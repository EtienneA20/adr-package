import { BoxGeometry, Group, LineSegments, Mesh, MeshBasicMaterial } from "three";
import { describe, expect, it, vi } from "vitest";

import { addMeshEdges } from "./mesh-edges";

describe("addMeshEdges", () => {
  it("ajoute les arêtes vives de chaque maillage, puis les retire et les libère", () => {
    const object = new Group();
    const mesh = new Mesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial());
    object.add(mesh, new Group());
    const remove = addMeshEdges(object);
    const [line] = mesh.children;
    if (!(line instanceof LineSegments)) throw new Error("arêtes absentes");
    // Les douze arêtes du cube, sans les diagonales de ses faces.
    const { geometry } = line as LineSegments;
    expect(geometry.getAttribute("position").count).toBe(24);
    const released = vi.fn();
    geometry.addEventListener("dispose", released);
    remove();
    expect(mesh.children).toEqual([]);
    expect(released).toHaveBeenCalledTimes(1);
  });
});
